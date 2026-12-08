import type { EmailOtpType } from '@supabase/supabase-js'
import { NextResponse, type NextRequest } from 'next/server'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { createClient } from '@/lib/supabase/server'
import { safeRedirectPath } from '@/lib/utils'

/**
 * Where links in Supabase auth emails land. Handles the default email template (?code=...) and
 * templates that send ?token_hash=...&type=..., which also work when the link is opened in
 * another browser. Signs the user in, then redirects to ?next= or the dashboard.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl

  if (await signInFromLink(searchParams)) {
    return NextResponse.redirect(new URL(safeRedirectPath(searchParams.get('next')), request.url))
  }
  return NextResponse.redirect(new URL('/login?error=link_invalid', request.url))
}

async function signInFromLink(searchParams: URLSearchParams) {
  const code = searchParams.get('code')
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  if (!isSupabaseConfigured || !(code || (tokenHash && type))) return false

  const supabase = await createClient()
  if (code) return !(await supabase.auth.exchangeCodeForSession(code)).error
  if (tokenHash && type) return !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error
  return false
}
