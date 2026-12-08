'use server'

import { revalidatePath } from 'next/cache'
import { getAccount } from '@/lib/session'
import { insertBusiness, updateBusiness } from '@/services/business'
import type { ActionResult } from '@/types'
import { businessSchema, firstIssue, type BusinessInput } from '@/validations'

/** Saves the user's business details, creating the business if they don't have one yet. */
export async function saveBusiness(input: BusinessInput): Promise<ActionResult> {
  const parsed = businessSchema.safeParse(input)
  if (!parsed.success) return { error: firstIssue(parsed.error) }

  const { supabase, user, business } = await getAccount()
  const { description, phone, email, website, address, ...rest } = parsed.data
  const values = {
    ...rest,
    description: description || null,
    phone: phone || null,
    email: email || null,
    website: website || null,
    address: address || null,
  }

  const { error } = business
    ? await updateBusiness(supabase, business.id, values)
    : await insertBusiness(supabase, { ...values, owner_id: user.id })
  if (error) return { error: error.message }

  revalidatePath('/dashboard', 'layout')
  return { message: business ? 'Saved' : 'Business created' }
}
