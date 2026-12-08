import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database, Tables } from './database'

export type { Database, Json, Tables, TablesInsert, TablesUpdate } from './database'

/** A Supabase client typed with this app's schema (browser, server or admin). */
export type TypedSupabaseClient = SupabaseClient<Database>

export type Profile = Tables<'profiles'>
export type Business = Tables<'businesses'>
export type Agent = Tables<'agents'>
export type Service = Tables<'services'>
export type Faq = Tables<'faqs'>
export type Conversation = Tables<'conversations'>
export type Appointment = Tables<'appointments'>
export type Widget = Tables<'widgets'>

/** What an auth server action returns when it doesn't redirect. */
export type ActionResult = {
  error?: string
  message?: string
}
