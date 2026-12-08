import type { TablesInsert, TablesUpdate, TypedSupabaseClient } from '@/types'

/** The user's business (their first, if they own several). Resolves to `{ data, error }` like any Supabase query. */
export function getOwnedBusiness(supabase: TypedSupabaseClient, ownerId: string) {
  return supabase
    .from('businesses')
    .select('*')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle()
}

export function getBusiness(supabase: TypedSupabaseClient, id: string) {
  return supabase.from('businesses').select('*').eq('id', id).maybeSingle()
}

export function insertBusiness(supabase: TypedSupabaseClient, values: TablesInsert<'businesses'>) {
  return supabase.from('businesses').insert(values).select('id').single()
}

export function updateBusiness(supabase: TypedSupabaseClient, id: string, values: TablesUpdate<'businesses'>) {
  return supabase.from('businesses').update(values).eq('id', id).select('id').single()
}

/** How many agents, services and FAQs a business has, for the dashboard overview. */
export async function getSetupCounts(supabase: TypedSupabaseClient, businessId: string) {
  const [agents, services, faqs] = await Promise.all([
    supabase.from('agents').select('id', { count: 'exact', head: true }).eq('business_id', businessId),
    supabase.from('services').select('id', { count: 'exact', head: true }).eq('business_id', businessId),
    supabase.from('faqs').select('id', { count: 'exact', head: true }).eq('business_id', businessId),
  ])
  const error = agents.error ?? services.error ?? faqs.error
  if (error) throw error

  return { agents: agents.count ?? 0, services: services.count ?? 0, faqs: faqs.count ?? 0 }
}
