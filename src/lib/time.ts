// Time zone helpers built on Intl, so they work in any runtime without a date library.
// Kept free of imports so they can be tested on their own.

type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

/** The wall-clock date and time of `date` in `timeZone`. */
export function zonedParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(date)
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value)
  return { year: get('year'), month: get('month'), day: get('day'), hour: get('hour'), minute: get('minute'), second: get('second') }
}

/** How far `timeZone` is ahead of UTC at `instant`, in milliseconds. */
function offsetMs(instant: number, timeZone: string) {
  const p = zonedParts(new Date(instant), timeZone)
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - instant
}

/**
 * Converts a wall-clock time such as "2026-12-10T15:30" in `timeZone` to the actual instant.
 * Returns null if the text is malformed or the time doesn't exist (February 30th, or an hour
 * skipped by a daylight saving change).
 */
export function zonedTimeToUtc(local: string, timeZone: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local)
  if (!match) return null
  const [year, month, day, hour, minute] = match.slice(1).map(Number)

  const asIfUtc = Date.UTC(year, month - 1, day, hour, minute)
  let instant = asIfUtc - offsetMs(asIfUtc, timeZone)
  instant = asIfUtc - offsetMs(instant, timeZone) // second pass settles daylight saving edges

  const check = zonedParts(new Date(instant), timeZone)
  const same = check.year === year && check.month === month && check.day === day && check.hour === hour && check.minute === minute
  return same ? new Date(instant) : null
}

/** The day of the week of a "YYYY-MM-DD" date. */
export function dayKeyOf(localDate: string): DayKey {
  const [year, month, day] = localDate.split('-').map(Number)
  const keys: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
  return keys[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]
}

const toMinutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5))

/**
 * Whether an appointment from `startHHMM` lasting `durationMinutes` fits inside one day's opening
 * hours. A closing time at or before the opening time means the business closes after midnight.
 */
export function fitsOpeningHours(
  hours: { is_open: boolean; opens: string; closes: string },
  startHHMM: string,
  durationMinutes: number,
) {
  if (!hours.is_open) return false
  const opens = toMinutes(hours.opens)
  let closes = toMinutes(hours.closes)
  if (closes <= opens) closes += 24 * 60
  const start = toMinutes(startHHMM)
  return start >= opens && start + durationMinutes <= closes
}

/** A date and time in `timeZone`, e.g. "Wed, Dec 10, 3:30 PM" or, long, "Wednesday, December 10, 2026 at 3:30 PM". */
export function formatDateTime(date: Date | string, timeZone: string, style: 'short' | 'long' = 'short') {
  const options: Intl.DateTimeFormatOptions =
    style === 'long'
      ? { timeZone, weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }
      : { timeZone, weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }
  return new Intl.DateTimeFormat('en-US', options).format(typeof date === 'string' ? new Date(date) : date)
}

/** A length of time like "45 s", "3 min" or "3 min 20 s". */
export function formatSeconds(seconds: number) {
  if (seconds < 60) return `${seconds} s`
  const minutes = Math.floor(seconds / 60)
  const rest = seconds % 60
  return rest === 0 ? `${minutes} min` : `${minutes} min ${rest} s`
}
