import type { TablesInsert, TablesUpdate, TypedSupabaseClient } from '@/types'

// Every query is scoped to the business as well as relying on Row Level Security.

export function listFaqs(supabase: TypedSupabaseClient, businessId: string) {
  return supabase.from('faqs').select('*').eq('business_id', businessId).order('created_at', { ascending: true })
}

export function insertFaq(supabase: TypedSupabaseClient, values: TablesInsert<'faqs'>) {
  return supabase.from('faqs').insert(values).select('id').single()
}

/** Resolves to the updated rows' ids: an empty list means the FAQ doesn't exist. */
export function updateFaq(supabase: TypedSupabaseClient, businessId: string, id: string, values: TablesUpdate<'faqs'>) {
  return supabase.from('faqs').update(values).eq('business_id', businessId).eq('id', id).select('id')
}

/** Resolves to the deleted rows' ids: an empty list means the FAQ doesn't exist. */
export function deleteFaq(supabase: TypedSupabaseClient, businessId: string, id: string) {
  return supabase.from('faqs').delete().eq('business_id', businessId).eq('id', id).select('id')
}
