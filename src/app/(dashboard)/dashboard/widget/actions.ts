'use server'

import { revalidatePath } from 'next/cache'
import { parseDomainList } from '@/lib/domains'
import { getAccount, NO_BUSINESS_MESSAGE } from '@/lib/session'
import { getAgent } from '@/services/agents'
import { getWidget, insertWidget, updateWidget } from '@/services/widgets'
import type { ActionResult } from '@/types'
import { firstIssue, widgetSchema, type WidgetInput } from '@/validations'

/** Saves the website widget settings, creating them the first time. */
export async function saveWidget(input: WidgetInput): Promise<ActionResult> {
  const parsed = widgetSchema.safeParse(input)
  if (!parsed.success) return { error: firstIssue(parsed.error) }

  const { supabase, business } = await getAccount()
  if (!business) return { error: NO_BUSINESS_MESSAGE }

  const { data: agent } = await getAgent(supabase, business.id, parsed.data.agent_id)
  if (!agent) return { error: 'Choose one of your agents.' }

  const values = { ...parsed.data, allowed_domains: parseDomainList(parsed.data.allowed_domains).domains }
  const { data: existing, error: loadError } = await getWidget(supabase, business.id)
  if (loadError) return { error: loadError.message }

  const { error } = existing
    ? await updateWidget(supabase, business.id, values)
    : await insertWidget(supabase, { ...values, business_id: business.id })
  if (error) return { error: error.message }

  revalidatePath('/dashboard/widget')
  return { message: 'Saved' }
}
