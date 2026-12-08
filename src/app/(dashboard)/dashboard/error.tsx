'use client'

import { useEffect, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Button from '@/components/ui/Button'

type Props = {
  error: Error & { digest?: string }
  reset: () => void
}

export default function DashboardError({ error, reset }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  useEffect(() => {
    console.error(error)
  }, [error])

  // Refetch the page's server data, then re-render it.
  const retry = () =>
    startTransition(() => {
      router.refresh()
      reset()
    })

  return (
    <div className="card-raised px-6 py-12 text-center">
      <h2 className="text-[15px] font-semibold">Something went wrong</h2>
      <p className="mx-auto mt-1 max-w-sm text-[13px] text-slate-400">
        This page couldn’t load. Try again in a moment. If it keeps happening, check that your Supabase project is
        running.
      </p>
      <Button className="mt-5" loading={pending} onClick={retry}>
        Try again
      </Button>
    </div>
  )
}
