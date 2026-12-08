import { z } from 'zod'
import { APPOINTMENT_STATUS_VALUES, INDUSTRY_VALUES, LANGUAGE_VALUES, VOICE_VALUES } from '@/constants'
import { parseDomainList } from '@/lib/domains'
import { isHttpUrl, isValidTimeZone } from '@/lib/utils'

const maxLength = (max: number) => `Use ${max} characters or fewer`

/** The first validation message, for server actions to return. */
export function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? 'Some fields are invalid.'
}

export const idSchema = z.uuid()

// ─── Auth ────────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})

export type LoginInput = z.infer<typeof loginSchema>

export const signupSchema = z.object({
  fullName: z.string().trim().min(1, 'Enter your name').max(100, maxLength(100)),
  businessName: z.string().trim().min(2, 'Enter your business name').max(120, maxLength(120)),
  industry: z.enum(INDUSTRY_VALUES, 'Choose an industry'),
  email: z.email('Enter a valid email address'),
  // Supabase rejects passwords longer than 72 characters.
  password: z.string().min(8, 'Use at least 8 characters').max(72, maxLength(72)),
})

export type SignupInput = z.infer<typeof signupSchema>

// ─── Business ────────────────────────────────────────────────────────────────

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a time like 09:00')

const dayHoursSchema = z
  .object({ is_open: z.boolean(), opens: time, closes: time })
  .refine((day) => !day.is_open || day.opens !== day.closes, {
    message: 'Opening and closing times must be different',
    path: ['closes'],
  })

export const businessHoursSchema = z.object({
  mon: dayHoursSchema,
  tue: dayHoursSchema,
  wed: dayHoursSchema,
  thu: dayHoursSchema,
  fri: dayHoursSchema,
  sat: dayHoursSchema,
  sun: dayHoursSchema,
})

export const businessSchema = z.object({
  name: z.string().trim().min(1, 'Enter your business name').max(120, maxLength(120)),
  industry: z.enum(INDUSTRY_VALUES, 'Choose an industry'),
  description: z.string().trim().max(1000, maxLength(1000)),
  phone: z
    .string()
    .trim()
    .max(30, maxLength(30))
    .regex(/^[\d\s+().-]*$/, 'Use digits, spaces and + ( ) - only'),
  email: z
    .string()
    .trim()
    .max(254, maxLength(254))
    .refine((value) => value === '' || z.email().safeParse(value).success, 'Enter a valid email address'),
  website: z
    .string()
    .trim()
    .max(300, maxLength(300))
    .refine((value) => value === '' || isHttpUrl(value), 'Enter a full web address, like https://example.com'),
  address: z.string().trim().max(300, maxLength(300)),
  timezone: z.string().refine(isValidTimeZone, 'Choose a time zone'),
  business_hours: businessHoursSchema,
})

export type BusinessInput = z.infer<typeof businessSchema>

// ─── Agents ──────────────────────────────────────────────────────────────────

export const agentSchema = z.object({
  name: z.string().trim().min(1, 'Give your agent a name').max(80, maxLength(80)),
  voice: z.enum(VOICE_VALUES, 'Choose a voice'),
  language: z.enum(LANGUAGE_VALUES, 'Choose a language'),
  greeting: z.string().trim().max(500, maxLength(500)),
  instructions: z.string().trim().max(4000, maxLength(4000)),
  is_active: z.boolean(),
})

export type AgentInput = z.infer<typeof agentSchema>

export const newAgentSchema = agentSchema.pick({ name: true, voice: true })

export type NewAgentInput = z.infer<typeof newAgentSchema>

// ─── Services ────────────────────────────────────────────────────────────────

export const serviceSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name').max(120, maxLength(120)),
  description: z.string().trim().max(500, maxLength(500)),
  duration_minutes: z
    .number('Enter the length in minutes')
    .int('Use whole minutes')
    .min(5, 'Use at least 5 minutes')
    .max(1440, 'Use 1440 minutes (24 hours) or less'),
  price: z
    .number('Enter a price, or leave it empty')
    .min(0, "Price can't be negative")
    .max(99_999_999.99, 'That price is too large')
    .nullable(),
  is_active: z.boolean(),
})

export type ServiceInput = z.infer<typeof serviceSchema>

// ─── FAQs ────────────────────────────────────────────────────────────────────

export const faqSchema = z.object({
  question: z.string().trim().min(1, 'Enter a question').max(500, maxLength(500)),
  answer: z.string().trim().min(1, 'Enter an answer').max(2000, maxLength(2000)),
})

export type FaqInput = z.infer<typeof faqSchema>

// ─── Calls ───────────────────────────────────────────────────────────────────

/** A saved call transcript: conversations.transcript. */
export const transcriptSchema = z
  .array(z.object({ role: z.enum(['user', 'assistant']), text: z.string().max(4000) }))
  .max(500)

export type Transcript = z.infer<typeof transcriptSchema>

/** A test call from the dashboard (agentId), or a call from the website widget (businessId plus its signed token). */
export const realtimeSessionRequestSchema = z.union([
  z.object({ agentId: z.uuid() }),
  z.object({ businessId: z.uuid(), token: z.string().max(200) }),
])

export type RealtimeSessionRequest = z.infer<typeof realtimeSessionRequestSchema>

// ─── Website widget ──────────────────────────────────────────────────────────

export const widgetSchema = z.object({
  is_active: z.boolean(),
  agent_id: z.uuid('Choose the agent that answers calls'),
  launcher_text: z.string().trim().min(1, 'Enter the button text').max(40, maxLength(40)),
  primary_color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a color like #22c55e'),
  position: z.enum(['bottom-right', 'bottom-left']),
  /** One domain per line; converted to widgets.allowed_domains when saved. */
  allowed_domains: z
    .string()
    .max(2000)
    .refine((text) => parseDomainList(text).invalid.length === 0, 'Use domain names like shop.com or *.shop.com, one per line')
    .refine((text) => parseDomainList(text).domains.length <= 20, 'List at most 20 domains'),
})

export type WidgetInput = z.infer<typeof widgetSchema>

export const toolCallRequestSchema = z.object({
  conversationId: z.uuid(),
  name: z.string().max(64),
  arguments: z.string().max(10_000),
})

export const saveConversationSchema = z.object({
  conversationId: z.uuid(),
  transcript: transcriptSchema,
  status: z.enum(['completed', 'failed']),
})

export const appointmentStatusSchema = z.enum(APPOINTMENT_STATUS_VALUES)
