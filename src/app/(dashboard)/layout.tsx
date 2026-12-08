import type { ReactNode } from 'react'
import Navbar from '@/components/dashboard/Navbar'
import Sidebar from '@/components/dashboard/Sidebar'
import Alert from '@/components/ui/Alert'
import { getAccount } from '@/lib/session'

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  // Redirects to /login without a session (normally the middleware has already done that).
  const { user, business, businessError } = await getAccount()

  return (
    <div className="min-h-screen">
      <Navbar businessName={business?.name} email={user.email} />
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 md:flex-row md:gap-8 md:px-6 md:py-8">
        <Sidebar />
        <main className="min-w-0 flex-1">
          {businessError && (
            <Alert className="mb-6">
              Couldn&apos;t load your business ({businessError.message}). If you haven&apos;t yet, run{' '}
              <code>supabase/schema.sql</code> in the Supabase SQL Editor.
            </Alert>
          )}
          {children}
        </main>
      </div>
    </div>
  )
}
