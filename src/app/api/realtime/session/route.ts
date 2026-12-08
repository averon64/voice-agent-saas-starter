import { NextResponse, type NextRequest } from 'next/server'
import { buildAgentInstructions, greetingFor } from '@/ai/prompt'
import { REALTIME_TOOLS } from '@/ai/tools'
import { WIDGET_CALLS_PER_HOUR } from '@/constants'
import { createRealtimeClientSecret, isOpenAiConfigured, realtimeCallsUrl } from '@/lib/openai'
import { createAdminClient } from '@/lib/supabase/admin'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { createClient } from '@/lib/supabase/server'
import { verifyWidgetToken } from '@/lib/widget-token'
import { getAgent } from '@/services/agents'
import { getBusiness, getOwnedBusiness } from '@/services/business'
import { insertConversation, updateConversation } from '@/services/conversations'
import { listFaqs } from '@/services/faqs'
import { listServices } from '@/services/services'
import { getWidget } from '@/services/widgets'
import type { Agent, Business, TypedSupabaseClient } from '@/types'
import { realtimeSessionRequestSchema } from '@/validations'

type CallTarget = { supabase: TypedSupabaseClient; business: Business; agent: Agent } | { error: string; status: number }

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

/**
 * Starts a call: logs a conversation and returns a short-lived OpenAI client secret that the
 * browser uses to connect. Either a test call by a signed-in owner, or a call from the website widget.
 */
export async function POST(request: NextRequest) {
  if (!isOpenAiConfigured()) {
    return fail('Voice calls need an OpenAI API key. Add OPENAI_API_KEY to your env file and restart the server.', 503)
  }
  if (!isSupabaseConfigured) return fail('Supabase is not configured.', 503)

  const parsed = realtimeSessionRequestSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail('Invalid request.', 400)

  const target =
    'agentId' in parsed.data ? await ownerTestCall(parsed.data.agentId) : await widgetCall(parsed.data.businessId, parsed.data.token)
  if ('error' in target) return fail(target.error, target.status)
  const { supabase, business, agent } = target

  const [services, faqs] = await Promise.all([listServices(supabase, business.id), listFaqs(supabase, business.id)])
  if (services.error || faqs.error) return fail("Couldn't load the business details.", 500)

  const { data: conversation, error } = await insertConversation(supabase, { business_id: business.id, agent_id: agent.id })
  if (error) return fail("Couldn't start the call log.", 500)

  const secret = await createRealtimeClientSecret({
    instructions: buildAgentInstructions({ business, agent, services: services.data, faqs: faqs.data }),
    voice: agent.voice,
    language: agent.language,
    tools: REALTIME_TOOLS,
  })
  if (!secret.ok) {
    await updateConversation(supabase, conversation.id, { status: 'failed', ended_at: new Date().toISOString() })
    return fail(`OpenAI couldn't start the call: ${secret.error}`, 502)
  }

  return NextResponse.json(
    {
      clientSecret: secret.value,
      callsUrl: realtimeCallsUrl(),
      conversationId: conversation.id,
      greeting: greetingFor(agent, business),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}

/** A test call with one of the signed-in user's agents (paused agents included). */
async function ownerTestCall(agentId: string): Promise<CallTarget> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Your session has expired. Log in again.', status: 401 }

  const { data: business } = await getOwnedBusiness(supabase, user.id)
  if (!business) return { error: 'Set up your business in Settings first.', status: 404 }
  const { data: agent } = await getAgent(supabase, business.id, agentId)
  if (!agent) return { error: 'This agent no longer exists.', status: 404 }
  return { supabase, business, agent }
}

/** A visitor's call from the website widget, which must be switched on and answered by an active agent. */
async function widgetCall(businessId: string, token: string): Promise<CallTarget> {
  let admin: TypedSupabaseClient
  try {
    admin = createAdminClient()
    if (!verifyWidgetToken(token, businessId)) {
      return { error: 'This page has expired. Reload it and try again.', status: 403 }
    }
  } catch {
    return { error: 'The server is missing SUPABASE_SERVICE_ROLE_KEY.', status: 503 }
  }

  const unavailable = { error: "This assistant isn't available right now.", status: 404 }
  const { data: widget } = await getWidget(admin, businessId)
  if (!widget?.is_active || !widget.agent_id) return unavailable
  const [{ data: business }, { data: agent }] = await Promise.all([
    getBusiness(admin, businessId),
    getAgent(admin, businessId, widget.agent_id),
  ])
  if (!business || !agent?.is_active) return unavailable

  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString()
  const { count } = await admin
    .from('conversations')
    .select('id', { count: 'exact', head: true })
    .eq('business_id', businessId)
    .gte('started_at', since)
  if ((count ?? 0) >= WIDGET_CALLS_PER_HOUR) {
    return { error: 'This assistant is very busy right now. Please try again a little later.', status: 429 }
  }

  return { supabase: admin, business, agent }
}
