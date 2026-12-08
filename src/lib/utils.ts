import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Joins class names, letting later Tailwind classes override earlier conflicting ones. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Returns `path` if it is a path on this site (like "/dashboard/agents"), otherwise `fallback`.
 * Use it on any user-supplied redirect target to prevent open redirects to other sites.
 */
export function safeRedirectPath(path: string | null | undefined, fallback = '/dashboard') {
  if (!path || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) return fallback
  return path
}

/** True for absolute http(s) URLs. Rejects other schemes such as javascript: and data:. */
export function isHttpUrl(value: string) {
  try {
    const { protocol } = new URL(value)
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

/** True for IANA time zone names the runtime knows, like "Europe/London". */
export function isValidTimeZone(value: string) {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value })
    return true
  } catch {
    return false
  }
}

/** Every IANA time zone as select options, UTC first. Includes `current` if the runtime doesn't list it. */
export function getTimeZoneOptions(current?: string | null) {
  const zones = Intl.supportedValuesOf('timeZone').filter((zone) => zone !== 'UTC')
  const all = ['UTC', ...zones]
  if (current && !all.includes(current)) all.unshift(current)
  return all.map((zone) => ({ value: zone, label: zone.replaceAll('_', ' ') }))
}

export function formatPrice(price: number | null) {
  return price === null ? 'No price set' : price.toFixed(2)
}

export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest} min`
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}
