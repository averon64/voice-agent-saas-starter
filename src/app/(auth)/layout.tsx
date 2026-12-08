import type { ReactNode } from 'react'
import Link from 'next/link'
import Alert from '@/components/ui/Alert'
import { APP_NAME } from '@/constants'
import { isSupabaseConfigured } from '@/lib/supabase/config'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="gradient-mesh flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 block text-center text-xl font-bold">
          <span className="text-gradient">{APP_NAME}</span>
        </Link>
        {!isSupabaseConfigured && (
          <Alert variant="warning" className="mb-4">
            Supabase isn&apos;t set up yet. Copy <code>.env.example</code> to <code>.env.local</code>, add your
            project URL and anon key, then restart the dev server.
          </Alert>
        )}
        {children}
      </div>
    </main>
  )
}
