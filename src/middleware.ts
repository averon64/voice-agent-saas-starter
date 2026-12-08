import type { NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export function middleware(request: NextRequest) {
  return updateSession(request)
}

export const config = {
  // Every route except static assets, the public widget script and API routes (which check auth themselves).
  matcher: ['/((?!_next/static|_next/image|favicon.ico|widget\\.js|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
}
