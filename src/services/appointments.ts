import type { AppointmentStatus } from '@/constants'
import type { TablesInsert, TypedSupabaseClient } from '@/types'

export function listAppointments(supabase: TypedSupabaseClient, businessId: string) {
  return supabase
    .from('appointments')
    .select('*, services(name)')
    .eq('business_id', businessId)
    .order('starts_at', { ascending: true })
}

export function insertAppointment(supabase: TypedSupabaseClient, values: TablesInsert<'appointments'>) {
  return supabase.from('appointments').insert(values).select('id').single()
}

/** Resolves to the updated rows' ids: an empty list means the appointment doesn't exist. */
export function updateAppointmentStatus(
  supabase: TypedSupabaseClient,
  businessId: string,
  id: string,
  status: AppointmentStatus,
) {
  return supabase.from('appointments').update({ status }).eq('business_id', businessId).eq('id', id).select('id')
}
