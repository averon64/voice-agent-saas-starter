'use server'

import { isAuthRetryableFetchError, type AuthError } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { isSupabaseConfigured, SUPABASE_SETUP_MESSAGE } from '@/lib/supabase/config'
import { createClient } from '@/lib/supabase/server'
import { safeRedirectPath } from '@/lib/utils'
import type { ActionResult } from '@/types'
import { loginSchema, signupSchema, type LoginInput, type SignupInput } from '@/validations'

export async function login(input: LoginInput, next?: string): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input)
  if (!parsed.success) return { error: 'Enter a valid email and password.' }
  if (!isSupabaseConfigured) return { error: SUPABASE_SETUP_MESSAGE }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword(parsed.data)
  if (error) return { error: errorMessage(error) }

  revalidatePath('/', 'layout')
  return { redirectTo: safeRedirectPath(next) }
}

export async function signup(input: SignupInput): Promise<ActionResult> {
  const parsed = signupSchema.safeParse(input)
  if (!parsed.success) return { error: 'Some fields are invalid. Check the form and try again.' }
  if (!isSupabaseConfigured) return { error: SUPABASE_SETUP_MESSAGE }

  const { email, password, fullName, businessName, industry } = parsed.data
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${await siteUrl()}/auth/confirm`,
      // The handle_new_user trigger in supabase/schema.sql creates the profile and business from these.
      data: { full_name: fullName, business_name: businessName, industry },
    },
  })
  if (error) return { error: errorMessage(error) }

  // With email confirmation on (the Supabase default) there's no session until the link is opened.
  if (!data.session) {
    return { message: `We sent a confirmation link to ${email}. Open it to activate your account.` }
  }

  revalidatePath('/', 'layout')
  return { redirectTo: '/dashboard' }
}

export async function signOut() {
  if (isSupabaseConfigured) {
    const supabase = await createClient()
    await supabase.auth.signOut()
  }
  revalidatePath('/', 'layout')
  redirect('/login')
}

// Supabase's own messages ("Invalid login credentials", "Email not confirmed", ...) are fine to show,
// but network failures surface as a bare "fetch failed".
function errorMessage(error: AuthError) {
  if (isAuthRetryableFetchError(error)) return "We couldn't reach the sign-in service. Check your connection and try again."
  return error.message
}

async function siteUrl() {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, '')
  if (configured) return configured
  return (await headers()).get('origin') ?? 'http://localhost:3000'
}
