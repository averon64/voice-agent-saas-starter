import { NextResponse, type NextRequest } from 'next/server'
import { executeTool } from '@/ai/execute'
import { createAdminClient } from '@/lib/supabase/admin'
import { getActiveConversation } from '@/services/conversations'
import { toolCallRequestSchema } from '@/validations'

const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

/**
 * Runs a function the voice agent called during a call. The conversation id, which only the
 * browser on the call knows, decides which business the function acts for.
 */
export async function POST(request: NextRequest) {
  const parsed = toolCallRequestSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail('Invalid request.', 400)

  let admin
  try {
    admin = createAdminClient()
  } catch {
    return fail('The server is missing SUPABASE_SERVICE_ROLE_KEY.', 503)
  }

  try {
    const conversation = await getActiveConversation(admin, parsed.data.conversationId)
    if (!conversation) return fail('This call has ended.', 410)
    const output = await executeTool(admin, conversation, parsed.data.name, parsed.data.arguments)
    return NextResponse.json({ output })
  } catch {
    return fail('The function could not be run.', 500)
  }
}
