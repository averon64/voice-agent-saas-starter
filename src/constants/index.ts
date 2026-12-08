export const APP_NAME = 'AI Voice Agents'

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
