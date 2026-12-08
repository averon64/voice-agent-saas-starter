export const APP_NAME = 'AI Voice Agents'

// ─── Industries ──────────────────────────────────────────────────────────────
// Keep in sync with the businesses.industry check constraint in supabase/schema.sql.
export const INDUSTRY_VALUES = ['receptionist', 'auto_repair', 'restaurant', 'healthcare'] as const

export type Industry = (typeof INDUSTRY_VALUES)[number]

export const INDUSTRY_LABELS: Record<Industry, string> = {
  receptionist: 'Receptionist & Front Desk',
  auto_repair: 'Car Repair & Auto Service',
  restaurant: 'Restaurant & Table Booking',
  healthcare: 'Healthcare & Patient Management',
}

export const INDUSTRY_OPTIONS = INDUSTRY_VALUES.map((value) => ({ value, label: INDUSTRY_LABELS[value] }))

export const isIndustry = (value: unknown): value is Industry => INDUSTRY_VALUES.includes(value as Industry)

// ─── Agents ──────────────────────────────────────────────────────────────────
// Voices offered by the OpenAI Realtime API. Marin and Cedar need a gpt-realtime model.
export const VOICE_VALUES = ['alloy', 'ash', 'ballad', 'coral', 'echo', 'sage', 'shimmer', 'verse', 'marin', 'cedar'] as const

export type Voice = (typeof VOICE_VALUES)[number]

export const VOICE_OPTIONS = VOICE_VALUES.map((value) => ({
  value,
  label: value.charAt(0).toUpperCase() + value.slice(1),
}))

export const isVoice = (value: unknown): value is Voice => VOICE_VALUES.includes(value as Voice)

export const LANGUAGE_VALUES = ['en', 'es', 'fr', 'de', 'it', 'pt', 'nl', 'hi', 'ar', 'zh', 'ja', 'ko'] as const

export type Language = (typeof LANGUAGE_VALUES)[number]

export const LANGUAGE_LABELS: Record<Language, string> = {
  en: 'English',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  it: 'Italian',
  pt: 'Portuguese',
  nl: 'Dutch',
  hi: 'Hindi',
  ar: 'Arabic',
  zh: 'Chinese',
  ja: 'Japanese',
  ko: 'Korean',
}

export const LANGUAGE_OPTIONS = LANGUAGE_VALUES.map((value) => ({ value, label: LANGUAGE_LABELS[value] }))

export const isLanguage = (value: unknown): value is Language => LANGUAGE_VALUES.includes(value as Language)

/** Starting instructions for a new agent, by industry. Owners can edit them afterwards. */
export const AGENT_INSTRUCTION_TEMPLATES: Record<Industry, string> = {
  receptionist: `You are the receptionist for this business. Greet callers warmly, answer their questions using the business details, services and FAQs you have been given, and book appointments when asked. Keep replies short and natural, like a real phone call. If you don't know an answer, say so and offer to take a message with the caller's name and phone number.`,
  auto_repair: `You are the front desk for an auto repair shop. Help callers book service appointments and answer questions about services, prices and opening hours using the information you have been given. Before booking, ask for the vehicle's make, model and year and a short description of the problem. Never diagnose a problem with certainty; suggest bringing the car in for an inspection. Keep replies short and friendly.`,
  restaurant: `You are the host for a restaurant. Take table reservations by asking for the date, time, party size, name and phone number, and confirm every detail back to the caller. Answer questions about opening hours, the menu and the location using the information you have been given, and handle special requests politely. Keep replies short and welcoming.`,
  healthcare: `You are the receptionist for a healthcare practice. Help patients book, reschedule or cancel appointments and answer questions about services, opening hours and location using the information you have been given. Never give medical advice. If a caller describes a medical emergency, tell them to hang up and call their local emergency number right away. Keep replies short, calm and professional.`,
}

export const defaultGreeting = (businessName: string) =>
  `Hi, thanks for calling ${businessName}! How can I help you today?`

// ─── Calls ───────────────────────────────────────────────────────────────────
/** Calls hang up automatically after this long, to cap OpenAI usage. */
export const MAX_CALL_SECONDS = 10 * 60

/** Most calls a business's website widget can start in an hour, to cap OpenAI costs. */
export const WIDGET_CALLS_PER_HOUR = 30

// Keep in sync with the widgets.position check constraint in supabase/schema.sql.
export const WIDGET_POSITION_OPTIONS = [
  { value: 'bottom-right', label: 'Bottom right' },
  { value: 'bottom-left', label: 'Bottom left' },
] as const

/** Length of an appointment booked without a matching service. */
export const DEFAULT_APPOINTMENT_MINUTES = 30

// Keep in sync with the appointments.status check constraint in supabase/schema.sql.
export const APPOINTMENT_STATUS_VALUES = ['pending', 'confirmed', 'cancelled', 'completed', 'no_show'] as const

export type AppointmentStatus = (typeof APPOINTMENT_STATUS_VALUES)[number]

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  cancelled: 'Cancelled',
  completed: 'Completed',
  no_show: 'No-show',
}

export const CONVERSATION_STATUS_LABELS: Record<string, string> = {
  active: 'In progress',
  completed: 'Completed',
  failed: 'Failed',
}

// ─── Opening hours ───────────────────────────────────────────────────────────
export const DAY_VALUES = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const

export type Day = (typeof DAY_VALUES)[number]

export const DAY_LABELS: Record<Day, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
}

/** Times are "HH:MM" in the business's time zone. A closing time earlier than the opening time means after midnight. */
export type DayHours = { is_open: boolean; opens: string; closes: string }

export type BusinessHours = Record<Day, DayHours>

export const DEFAULT_BUSINESS_HOURS: BusinessHours = {
  mon: { is_open: true, opens: '09:00', closes: '17:00' },
  tue: { is_open: true, opens: '09:00', closes: '17:00' },
  wed: { is_open: true, opens: '09:00', closes: '17:00' },
  thu: { is_open: true, opens: '09:00', closes: '17:00' },
  fri: { is_open: true, opens: '09:00', closes: '17:00' },
  sat: { is_open: false, opens: '09:00', closes: '17:00' },
  sun: { is_open: false, opens: '09:00', closes: '17:00' },
}
