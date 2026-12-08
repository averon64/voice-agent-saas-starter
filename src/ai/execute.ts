import 'server-only'
import { DEFAULT_APPOINTMENT_MINUTES, DAY_LABELS } from '@/constants'
import { describeDayHours } from '@/ai/prompt'
import { bookAppointmentArgsSchema } from '@/ai/tools'
import { dayKeyOf, fitsOpeningHours, formatDateTime, zonedTimeToUtc } from '@/lib/time'
import { insertAppointment } from '@/services/appointments'
import { updateConversation } from '@/services/conversations'
import { listServices } from '@/services/services'
import type { Conversation, TypedSupabaseClient } from '@/types'
import { businessHoursSchema } from '@/validations'

/** What a tool sends back to the model. `error` is phrased so the agent can pass it on to the caller. */
export type ToolResult = { ok: true; [key: string]: unknown } | { ok: false; error: string }

/** Runs a function the agent called, for the business that owns the conversation. */
export async function executeTool(
  supabase: TypedSupabaseClient,
  conversation: Conversation,
  name: string,
  rawArguments: string,
): Promise<ToolResult> {
  let args: unknown
  try {
    args = JSON.parse(rawArguments)
  } catch {
    return { ok: false, error: 'The function arguments were not valid JSON.' }
  }

  switch (name) {
    case 'book_appointment':
      return bookAppointment(supabase, conversation, args)
    default:
      return { ok: false, error: `There is no function called ${name}.` }
  }
}

async function bookAppointment(supabase: TypedSupabaseClient, conversation: Conversation, input: unknown): Promise<ToolResult> {
  const parsed = bookAppointmentArgsSchema.safeParse(input)
  if (!parsed.success) {
    const problems = parsed.error.issues.map((issue) =>
      issue.message.startsWith(String(issue.path[0])) ? issue.message : `${issue.path.join('.')}: ${issue.message}`,
    )
    return { ok: false, error: `Some details are missing or invalid: ${problems.join('; ')}.` }
  }
  const args = parsed.data

  const [businessResult, servicesResult] = await Promise.all([
    supabase.from('businesses').select('*').eq('id', conversation.business_id).single(),
    listServices(supabase, conversation.business_id),
  ])
  const business = businessResult.data
  if (!business) return { ok: false, error: 'The business could not be found.' }

  const offered = (servicesResult.data ?? []).filter((service) => service.is_active)
  const service = args.service ? offered.find((s) => s.name.toLowerCase() === args.service!.toLowerCase()) : undefined
  if (args.service && !service) {
    const names = offered.map((s) => s.name).join(', ')
    return { ok: false, error: `There is no service called "${args.service}". The services are: ${names || 'none listed'}.` }
  }
  const duration = service?.duration_minutes ?? DEFAULT_APPOINTMENT_MINUTES

  const startsAt = zonedTimeToUtc(args.starts_at, business.timezone)
  if (!startsAt) return { ok: false, error: 'That date and time does not exist. Ask for another time.' }
  if (startsAt.getTime() < Date.now()) return { ok: false, error: 'That time has already passed. Ask for a time in the future.' }

  const hours = businessHoursSchema.safeParse(business.business_hours)
  if (hours.success) {
    const day = dayKeyOf(args.starts_at.slice(0, 10))
    if (!fitsOpeningHours(hours.data[day], args.starts_at.slice(11, 16), duration)) {
      return {
        ok: false,
        error: `The business isn't open for that whole appointment. Hours on ${DAY_LABELS[day]}: ${describeDayHours(hours.data[day])}. The appointment takes ${duration} minutes.`,
      }
    }
  }

  const { data, error } = await insertAppointment(supabase, {
    business_id: business.id,
    conversation_id: conversation.id,
    service_id: service?.id ?? null,
    customer_name: args.customer_name,
    customer_phone: args.customer_phone,
    starts_at: startsAt.toISOString(),
    ends_at: new Date(startsAt.getTime() + duration * 60_000).toISOString(),
    notes: args.notes || null,
  })
  if (error) return { ok: false, error: 'The booking could not be saved. Apologize and offer to take a message instead.' }

  // Remember who was on the call, for the conversation list.
  await updateConversation(supabase, conversation.id, {
    customer_name: args.customer_name,
    customer_phone: args.customer_phone,
  })

  return {
    ok: true,
    appointment_id: data.id,
    service: service?.name ?? null,
    starts: formatDateTime(startsAt, business.timezone, 'long'),
    next_step: 'Tell the caller they are booked for this time and that the business will be in touch if anything changes.',
  }
}
