import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import Navbar from '@/components/dashboard/Navbar'
import Alert from '@/components/ui/Alert'
import { isSupabaseConfigured } from '@/lib/supabase/config'
import { createClient } from '@/lib/supabase/server'
import { getOwnedBusiness } from '@/services/business'

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  // The middleware already redirects signed-out visitors; this guards against it being bypassed.
  if (!isSupabaseConfigured) redirect('/login')

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: business, error } = await getOwnedBusiness(supabase, user.id)

  return (
    <div className="min-h-screen">
      <Navbar businessName={business?.name} email={user.email} />
      <main className="mx-auto max-w-6xl px-6 py-8">
        {error && (
          <Alert className="mb-6">
            Couldn&apos;t load your business ({error.message}). If you haven&apos;t yet, run{' '}
            <code>supabase/schema.sql</code> in the Supabase SQL Editor.
          </Alert>
        )}
        {children}
      </main>
    </div>
  )
}
