import { NextResponse, type NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getActiveConversation, updateConversation } from '@/services/conversations'
import { saveConversationSchema } from '@/validations'

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

/** Saves the transcript when a call ends. Like the tools endpoint, the conversation id is the authorization. */
export async function POST(request: NextRequest) {
  const parsed = saveConversationSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail('Invalid request.', 400)

  let admin
  try {
    admin = createAdminClient()
  } catch {
    return fail('The server is missing SUPABASE_SERVICE_ROLE_KEY.', 503)
  }

  try {
    const conversation = await getActiveConversation(admin, parsed.data.conversationId)
    if (!conversation) return fail('This call has already ended.', 410)

    const endedAt = new Date()
    const { error } = await updateConversation(admin, conversation.id, {
      transcript: parsed.data.transcript,
      status: parsed.data.status,
      ended_at: endedAt.toISOString(),
      duration_seconds: Math.max(0, Math.round((endedAt.getTime() - Date.parse(conversation.started_at)) / 1000)),
    })
    if (error) return fail("Couldn't save the conversation.", 500)
    return NextResponse.json({ ok: true })
  } catch {
    return fail("Couldn't save the conversation.", 500)
  }
}
