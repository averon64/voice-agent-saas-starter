import { NextResponse, type NextRequest } from 'next/server'
import { buildAgentInstructions, greetingFor } from '@/ai/prompt'
import { REALTIME_TOOLS } from '@/ai/tools'
import { createRealtimeClientSecret, isOpenAiConfigured, realtimeCallsUrl } from '@/lib/openai'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { createClient } from '@/lib/supabase/server'
import { getAgent } from '@/services/agents'
import { getOwnedBusiness } from '@/services/business'
import { insertConversation, updateConversation } from '@/services/conversations'
import { listFaqs } from '@/services/faqs'
import { listServices } from '@/services/services'
import { realtimeSessionRequestSchema } from '@/validations'

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

/**
 * Starts a test call with one of the signed-in user's agents: logs a conversation and returns a
 * short-lived OpenAI client secret that the browser uses to connect.
 */
export async function POST(request: NextRequest) {
  if (!isOpenAiConfigured()) {
    return fail('Voice calls need an OpenAI API key. Add OPENAI_API_KEY to your env file and restart the server.', 503)
  }
  if (!isSupabaseConfigured) return fail('Supabase is not configured.', 503)

  const parsed = realtimeSessionRequestSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail('Invalid request.', 400)

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return fail('Your session has expired. Log in again.', 401)

  const { data: business } = await getOwnedBusiness(supabase, user.id)
  if (!business) return fail('Set up your business in Settings first.', 404)
  const { data: agent } = await getAgent(supabase, business.id, parsed.data.agentId)
  if (!agent) return fail('This agent no longer exists.', 404)

  const [services, faqs] = await Promise.all([listServices(supabase, business.id), listFaqs(supabase, business.id)])
  if (services.error || faqs.error) return fail("Couldn't load your business details.", 500)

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
