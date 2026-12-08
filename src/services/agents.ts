import type { TablesInsert, TablesUpdate, TypedSupabaseClient } from '@/types'

// Every query is scoped to the business as well as relying on Row Level Security.

export function listAgents(supabase: TypedSupabaseClient, businessId: string) {
  return supabase.from('agents').select('*').eq('business_id', businessId).order('created_at', { ascending: true })
}

export function getAgent(supabase: TypedSupabaseClient, businessId: string, id: string) {
  return supabase.from('agents').select('*').eq('business_id', businessId).eq('id', id).maybeSingle()
}

export function insertAgent(supabase: TypedSupabaseClient, values: TablesInsert<'agents'>) {
  return supabase.from('agents').insert(values).select('id').single()
}

/** Resolves to the updated rows' ids: an empty list means the agent doesn't exist. */
export function updateAgent(
  supabase: TypedSupabaseClient,
  businessId: string,
  id: string,
  values: TablesUpdate<'agents'>,
) {
  return supabase.from('agents').update(values).eq('business_id', businessId).eq('id', id).select('id')
}

/** Resolves to the deleted rows' ids: an empty list means the agent doesn't exist. */
export function deleteAgent(supabase: TypedSupabaseClient, businessId: string, id: string) {
  return supabase.from('agents').delete().eq('business_id', businessId).eq('id', id).select('id')
}
