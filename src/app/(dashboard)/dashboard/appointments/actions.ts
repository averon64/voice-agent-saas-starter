'use server'

import { revalidatePath } from 'next/cache'
import { getAccount, NO_BUSINESS_MESSAGE } from '@/lib/session'
import { updateAppointmentStatus } from '@/services/appointments'
import type { ActionResult } from '@/types'
import { appointmentStatusSchema, idSchema } from '@/validations'

export async function setAppointmentStatus(id: string, status: string): Promise<ActionResult> {
  const parsedStatus = appointmentStatusSchema.safeParse(status)
  if (!idSchema.safeParse(id).success || !parsedStatus.success) return { error: 'Invalid appointment or status.' }

  const { supabase, business } = await getAccount()
  if (!business) return { error: NO_BUSINESS_MESSAGE }

  const { data, error } = await updateAppointmentStatus(supabase, business.id, id, parsedStatus.data)
  if (error) return { error: error.message }
  if (data.length === 0) return { error: 'This appointment no longer exists.' }

  revalidatePath('/dashboard/appointments')
  return { message: 'Saved' }
}
