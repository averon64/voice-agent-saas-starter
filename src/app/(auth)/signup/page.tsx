import type { Metadata } from 'next'
import Link from 'next/link'
import SignupForm from '@/components/auth/SignupForm'
import Card from '@/components/ui/Card'

export const metadata: Metadata = { title: 'Create your account' }

export default function SignupPage() {
  return (
    <Card>
      <h1 className="text-lg font-semibold">Create your account</h1>
      <p className="mt-1 text-[13px] text-slate-400">Set up your business and start building voice agents.</p>
      <div className="mt-6">
        <SignupForm />
      </div>
      <p className="mt-6 text-center text-[13px] text-slate-400">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-brand-400 hover:underline">
          Log in
        </Link>
      </p>
    </Card>
  )
}
