import type { TypedSupabaseClient } from '@/types'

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
