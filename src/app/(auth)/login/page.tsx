import type { Metadata } from 'next'
import Link from 'next/link'
import LoginForm from '@/components/auth/LoginForm'
import Alert from '@/components/ui/Alert'
import Card from '@/components/ui/Card'

export const metadata: Metadata = { title: 'Log in' }

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams
  const next = typeof params.next === 'string' ? params.next : undefined
  const linkInvalid = params.error === 'link_invalid'

  return (
    <Card>
      <h1 className="text-lg font-semibold">Log in</h1>
      <p className="mt-1 text-[13px] text-slate-400">Welcome back. Log in to manage your voice agents.</p>
      {linkInvalid && (
        <Alert className="mt-4">
          We couldn&apos;t sign you in with that link. Try logging in. If your email isn&apos;t confirmed yet, sign
          up again to get a new link.
        </Alert>
      )}
      <div className="mt-6">
        <LoginForm next={next} />
      </div>
      <p className="mt-6 text-center text-[13px] text-slate-400">
        New here?{' '}
        <Link href="/signup" className="font-medium text-brand-400 hover:underline">
          Create an account
        </Link>
      </p>
    </Card>
  )
}
