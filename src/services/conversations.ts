import type { TablesInsert, TablesUpdate, TypedSupabaseClient } from '@/types'

/** Calls older than this can no longer be updated through the public call endpoints. */
const CONVERSATION_WRITE_WINDOW_MS = 3 * 60 * 60 * 1000

export function listConversations(supabase: TypedSupabaseClient, businessId: string, limit = 50) {
  return supabase
    .from('conversations')
    .select('*, agents(name)')
    .eq('business_id', businessId)
    .order('started_at', { ascending: false })
    .limit(limit)
}

export function insertConversation(supabase: TypedSupabaseClient, values: TablesInsert<'conversations'>) {
  return supabase.from('conversations').insert(values).select('id').single()
}

export function updateConversation(supabase: TypedSupabaseClient, id: string, values: TablesUpdate<'conversations'>) {
  return supabase.from('conversations').update(values).eq('id', id)
}

/**
 * A conversation that is still in progress and recent enough to accept updates. The call
 * endpoints use its id, known only to the browser that started the call, as their authorization.
 */
export async function getActiveConversation(supabase: TypedSupabaseClient, id: string) {
  const { data, error } = await supabase.from('conversations').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  if (!data || data.status !== 'active') return null
  if (Date.now() - new Date(data.started_at).getTime() > CONVERSATION_WRITE_WINDOW_MS) return null
  return data
}
