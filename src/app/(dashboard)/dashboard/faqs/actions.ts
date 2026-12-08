'use server'

import { revalidatePath } from 'next/cache'
import { getAccount, NO_BUSINESS_MESSAGE } from '@/lib/session'
import { deleteFaq, insertFaq, updateFaq } from '@/services/faqs'
import type { ActionResult } from '@/types'
import { faqSchema, firstIssue, idSchema, type FaqInput } from '@/validations'

const NOT_FOUND = 'This FAQ no longer exists. It may have been deleted.'

/** Adds an FAQ when `id` is null, otherwise updates that FAQ. */
export async function saveFaq(id: string | null, input: FaqInput): Promise<ActionResult> {
  if (id !== null && !idSchema.safeParse(id).success) return { error: NOT_FOUND }
  const parsed = faqSchema.safeParse(input)
  if (!parsed.success) return { error: firstIssue(parsed.error) }

  const { supabase, business } = await getAccount()
  if (!business) return { error: NO_BUSINESS_MESSAGE }

  if (id === null) {
    const { error } = await insertFaq(supabase, { ...parsed.data, business_id: business.id })
    if (error) return { error: error.message }
  } else {
    const { data, error } = await updateFaq(supabase, business.id, id, parsed.data)
    if (error) return { error: error.message }
    if (data.length === 0) return { error: NOT_FOUND }
  }

  revalidatePath('/dashboard', 'layout')
  return { message: id === null ? 'FAQ added' : 'Saved' }
}

export async function removeFaq(id: string): Promise<ActionResult> {
  if (!idSchema.safeParse(id).success) return { error: NOT_FOUND }

  const { supabase, business } = await getAccount()
  if (!business) return { error: NO_BUSINESS_MESSAGE }

  const { data, error } = await deleteFaq(supabase, business.id, id)
  if (error) return { error: error.message }
  if (data.length === 0) return { error: NOT_FOUND }

  revalidatePath('/dashboard', 'layout')
  return { message: 'FAQ deleted' }
}
