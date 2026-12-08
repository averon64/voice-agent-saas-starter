import type { TablesInsert, TablesUpdate, TypedSupabaseClient } from '@/types'

/** A business's widget settings (each business has at most one), or null if it hasn't set one up. */
export function getWidget(supabase: TypedSupabaseClient, businessId: string) {
  return supabase.from('widgets').select('*').eq('business_id', businessId).maybeSingle()
}

export function insertWidget(supabase: TypedSupabaseClient, values: TablesInsert<'widgets'>) {
  return supabase.from('widgets').insert(values).select('id').single()
}

export function updateWidget(supabase: TypedSupabaseClient, businessId: string, values: TablesUpdate<'widgets'>) {
  return supabase.from('widgets').update(values).eq('business_id', businessId).select('id')
}
