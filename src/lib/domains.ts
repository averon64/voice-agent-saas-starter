// Website domain helpers for the widget's allowed sites. Kept free of imports so they can be tested on their own.

/** Turns "https://www.Shop.com/contact" into "www.shop.com". Returns null if it isn't a domain name. */
export function normalizeDomain(input: string): string | null {
  const value = input
    .trim()
    .toLowerCase()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//, '')
    .split(/[/?#]/)[0]
    .replace(/:\d+$/, '')
  return /^(\*\.)?([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)*[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(value) ? value : null
}

/** Splits text with one domain per line (or separated by commas or spaces) into normalized domains. */
export function parseDomainList(text: string) {
  const domains: string[] = []
  const invalid: string[] = []
  for (const item of text.split(/[\s,]+/).filter(Boolean)) {
    const domain = normalizeDomain(item)
    if (domain) domains.push(domain)
    else invalid.push(item)
  }
  return { domains: [...new Set(domains)], invalid }
}

/** Whether `host` matches the allowed list. An empty list allows every site; "*.shop.com" also allows shop.com. */
export function isAllowedHost(host: string, allowed: readonly string[]) {
  if (allowed.length === 0) return true
  const name = host.toLowerCase()
  return allowed.some((domain) =>
    domain.startsWith('*.') ? name === domain.slice(2) || name.endsWith(domain.slice(1)) : name === domain,
  )
}

/** The host name of a URL such as an Origin or Referer header, or null. */
export function hostOf(url: string | null | undefined) {
  if (!url) return null
  try {
    return new URL(url).hostname
  } catch {
    return null
  }
}
