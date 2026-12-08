import 'server-only'
import { cache } from 'react'
import { redirect } from 'next/navigation'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { createClient } from '@/lib/supabase/server'
import { getOwnedBusiness } from '@/services/business'

export const NO_BUSINESS_MESSAGE = 'Set up your business in Settings first.'

/**
 * The signed-in user, their business (null if they have none yet) and a Supabase client acting as
 * them, for dashboard pages and server actions. Redirects to /login without a session. Runs once
 * per request, however many components call it.
 */
export const getAccount = cache(async () => {
  if (!isSupabaseConfigured) redirect('/login')

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: business, error: businessError } = await getOwnedBusiness(supabase, user.id)
  return { supabase, user, business, businessError }
})
