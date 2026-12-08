export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

/** False until .env.local has a Supabase URL and anon key, so the app can explain the setup instead of crashing. */
export const isSupabaseConfigured = /^https?:\/\/\S+$/.test(supabaseUrl) && supabaseAnonKey.length > 0

export const SUPABASE_SETUP_MESSAGE =
  'Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, then restart the dev server.'

export function assertSupabaseConfigured() {
  if (!isSupabaseConfigured) throw new Error(SUPABASE_SETUP_MESSAGE)
}
