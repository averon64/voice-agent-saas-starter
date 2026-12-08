import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from '@/types/database'
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from './config'

const AUTH_PAGES = ['/login', '/signup']

const isProtected = (pathname: string) => pathname === '/dashboard' || pathname.startsWith('/dashboard/')

/**
 * Refreshes the Supabase session cookie, sends signed-out visitors from the dashboard to the login
 * page, and sends signed-in users from the login and signup pages to the dashboard.
 */
export async function updateSession(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  if (!isSupabaseConfigured) {
    // Without Supabase there's no session to check. The login page explains the setup.
    return isProtected(pathname) ? NextResponse.redirect(new URL('/login', request.url)) : NextResponse.next()
  }

  let response = NextResponse.next({ request })

  const supabase = createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value)
        response = NextResponse.next({ request })
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options)
        // Cache headers that stop CDNs from caching a response that sets auth cookies.
        for (const [key, value] of Object.entries(headers)) response.headers.set(key, value)
      },
    },
  })

  // Checks the session with Supabase Auth and refreshes it if it has expired. Keep this directly
  // after createServerClient: code in between can make users get signed out at random.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const redirectTo = (path: string, params: Record<string, string> = {}) => {
    const url = new URL(path, request.url)
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value)
    const redirect = NextResponse.redirect(url)
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie)
    return redirect
  }

  if (!user && isProtected(pathname)) return redirectTo('/login', { next: pathname + search })
  if (user && AUTH_PAGES.includes(pathname)) return redirectTo('/dashboard')
  return response
}
