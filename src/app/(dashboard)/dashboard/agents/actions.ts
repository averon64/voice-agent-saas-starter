'use server'

import { revalidatePath } from 'next/cache'
import { AGENT_INSTRUCTION_TEMPLATES, defaultGreeting, isIndustry } from '@/constants'
import { getAccount, NO_BUSINESS_MESSAGE } from '@/lib/session'
import { deleteAgent, insertAgent, updateAgent } from '@/services/agents'
import type { ActionResult } from '@/types'
import { agentSchema, firstIssue, idSchema, newAgentSchema, type AgentInput, type NewAgentInput } from '@/validations'

const NOT_FOUND = 'This agent no longer exists. It may have been deleted.'

/** Creates an agent with a greeting and instructions suited to the business, then opens it. */
export async function createAgent(input: NewAgentInput): Promise<ActionResult> {
  const parsed = newAgentSchema.safeParse(input)
  if (!parsed.success) return { error: firstIssue(parsed.error) }

  const { supabase, business } = await getAccount()
  if (!business) return { error: NO_BUSINESS_MESSAGE }

  const industry = isIndustry(business.industry) ? business.industry : 'receptionist'
  const { data, error } = await insertAgent(supabase, {
    ...parsed.data,
    business_id: business.id,
    greeting: defaultGreeting(business.name),
    instructions: AGENT_INSTRUCTION_TEMPLATES[industry],
  })
  if (error) return { error: error.message }

  revalidatePath('/dashboard', 'layout')
  return { redirectTo: `/dashboard/agents/${data.id}` }
}

export async function saveAgent(id: string, input: AgentInput): Promise<ActionResult> {
  if (!idSchema.safeParse(id).success) return { error: NOT_FOUND }
  const parsed = agentSchema.safeParse(input)
  if (!parsed.success) return { error: firstIssue(parsed.error) }

  const { supabase, business } = await getAccount()
  if (!business) return { error: NO_BUSINESS_MESSAGE }

  const { greeting, instructions, ...rest } = parsed.data
  const { data, error } = await updateAgent(supabase, business.id, id, {
    ...rest,
    greeting: greeting || null,
    instructions: instructions || null,
  })
  if (error) return { error: error.message }
  if (data.length === 0) return { error: NOT_FOUND }

  revalidatePath('/dashboard', 'layout')
  return { message: 'Saved' }
}

export async function removeAgent(id: string): Promise<ActionResult> {
  if (!idSchema.safeParse(id).success) return { error: NOT_FOUND }

  const { supabase, business } = await getAccount()
  if (!business) return { error: NO_BUSINESS_MESSAGE }

  const { data, error } = await deleteAgent(supabase, business.id, id)
  if (error) return { error: error.message }
  if (data.length === 0) return { error: NOT_FOUND }

  // No revalidatePath here: it would re-render the page we're on, showing "not found" for the
  // agent just deleted. The client navigates away and refreshes instead (see DeleteButton).
  return { redirectTo: '/dashboard/agents' }
}
