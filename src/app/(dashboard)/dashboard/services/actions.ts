'use server'

import { revalidatePath } from 'next/cache'
import { getAccount, NO_BUSINESS_MESSAGE } from '@/lib/session'
import { deleteService, insertService, updateService } from '@/services/services'
import type { ActionResult } from '@/types'
import { firstIssue, idSchema, serviceSchema, type ServiceInput } from '@/validations'

const NOT_FOUND = 'This service no longer exists. It may have been deleted.'

/** Adds a service when `id` is null, otherwise updates that service. */
export async function saveService(id: string | null, input: ServiceInput): Promise<ActionResult> {
  if (id !== null && !idSchema.safeParse(id).success) return { error: NOT_FOUND }
  const parsed = serviceSchema.safeParse(input)
  if (!parsed.success) return { error: firstIssue(parsed.error) }

  const { supabase, business } = await getAccount()
  if (!business) return { error: NO_BUSINESS_MESSAGE }

  const values = { ...parsed.data, description: parsed.data.description || null }

  if (id === null) {
    const { error } = await insertService(supabase, { ...values, business_id: business.id })
    if (error) return { error: error.message }
  } else {
    const { data, error } = await updateService(supabase, business.id, id, values)
    if (error) return { error: error.message }
    if (data.length === 0) return { error: NOT_FOUND }
  }

  revalidatePath('/dashboard', 'layout')
  return { message: id === null ? 'Service added' : 'Saved' }
}

export async function removeService(id: string): Promise<ActionResult> {
  if (!idSchema.safeParse(id).success) return { error: NOT_FOUND }

  const { supabase, business } = await getAccount()
  if (!business) return { error: NO_BUSINESS_MESSAGE }

  const { data, error } = await deleteService(supabase, business.id, id)
  if (error) return { error: error.message }
  if (data.length === 0) return { error: NOT_FOUND }

  revalidatePath('/dashboard', 'layout')
  return { message: 'Service deleted' }
}
