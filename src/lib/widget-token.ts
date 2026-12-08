import 'server-only'
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

// The embed page hands its call window a signed token, and the session endpoint only starts widget
// calls that present one. So calls can only start from a widget the app itself served (on an
// allowed site), not by posting to the API directly.

const TOKEN_LIFETIME_SECONDS = 2 * 60 * 60

function key() {
  // WIDGET_SECRET is optional; by default the key is derived from the service role key.
  const base = process.env.WIDGET_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!base) throw new Error('Set SUPABASE_SERVICE_ROLE_KEY (or WIDGET_SECRET) to use the website widget.')
  return createHash('sha256').update(`widget-token:${base}`).digest()
}

const sign = (payload: string) => createHmac('sha256', key()).update(payload).digest('base64url')

export function createWidgetToken(businessId: string, now = Date.now()) {
  const expires = Math.floor(now / 1000) + TOKEN_LIFETIME_SECONDS
  return `${expires}.${sign(`${businessId}.${expires}`)}`
}

export function verifyWidgetToken(token: string, businessId: string, now = Date.now()) {
  const [expires, signature] = token.split('.')
  if (!expires || !signature || !(Number(expires) > now / 1000)) return false
  const expected = Buffer.from(sign(`${businessId}.${expires}`))
  const actual = Buffer.from(signature)
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}
