import type { NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export function middleware(request: NextRequest) {
  return updateSession(request)
}

export const config = {
  // Every route except static assets, API routes (which check auth themselves) and the public
  // website widget (its script and its call window), which never need a session.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|widget\\.js|api/|embed/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
}
