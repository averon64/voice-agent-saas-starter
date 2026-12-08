import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/database'
import { assertSupabaseConfigured, supabaseAnonKey, supabaseUrl } from './config'

/** Supabase client for Client Components, acting as the signed-in user. */
export function createClient() {
  assertSupabaseConfigured()
  return createBrowserClient<Database>(supabaseUrl, supabaseAnonKey)
}
