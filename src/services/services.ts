import type { TablesInsert, TablesUpdate, TypedSupabaseClient } from '@/types'

// Every query is scoped to the business as well as relying on Row Level Security.

export function listServices(supabase: TypedSupabaseClient, businessId: string) {
  return supabase.from('services').select('*').eq('business_id', businessId).order('name', { ascending: true })
}

export function insertService(supabase: TypedSupabaseClient, values: TablesInsert<'services'>) {
  return supabase.from('services').insert(values).select('id').single()
}

/** Resolves to the updated rows' ids: an empty list means the service doesn't exist. */
export function updateService(
  supabase: TypedSupabaseClient,
  businessId: string,
  id: string,
  values: TablesUpdate<'services'>,
) {
  return supabase.from('services').update(values).eq('business_id', businessId).eq('id', id).select('id')
}

/** Resolves to the deleted rows' ids: an empty list means the service doesn't exist. */
export function deleteService(supabase: TypedSupabaseClient, businessId: string, id: string) {
  return supabase.from('services').delete().eq('business_id', businessId).eq('id', id).select('id')
}
