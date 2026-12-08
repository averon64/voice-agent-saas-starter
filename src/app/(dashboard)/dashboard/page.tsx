import type { Metadata } from 'next'
import Link from 'next/link'
import { Bot, ChevronRight, Circle, CircleCheck, ClipboardList, MessageCircleQuestion } from 'lucide-react'
import NoBusiness from '@/components/dashboard/NoBusiness'
import PageHeader from '@/components/dashboard/PageHeader'
import AnalyticsCard from '@/components/ui/AnalyticsCard'
import { getAccount } from '@/lib/session'
import { cn } from '@/lib/utils'
import { getSetupCounts } from '@/services/business'

export const metadata: Metadata = { title: 'Overview' }

export default async function DashboardPage() {
  const { supabase, user, business } = await getAccount()
  if (!business) return <NoBusiness />

  const counts = await getSetupCounts(supabase, business.id)
  const fullName = user.user_metadata?.full_name
  const firstName = typeof fullName === 'string' ? fullName.trim().split(/\s+/)[0] : ''

  const steps = [
    {
      done: Boolean(business.phone || business.address || business.description),
      title: 'Add your business details',
      description: 'Contact details, a short description and your opening hours.',
      href: '/dashboard/settings',
    },
    {
      done: counts.agents > 0,
      title: 'Create your voice agent',
      description: 'Pick a voice, then review its greeting and instructions.',
      href: '/dashboard/agents',
    },
    {
      done: counts.services > 0,
      title: 'List your services',
      description: 'What you offer, how long it takes and what it costs.',
      href: '/dashboard/services',
    },
    {
      done: counts.faqs > 0,
      title: 'Answer common questions',
      description: 'The questions callers ask most, with your answers.',
      href: '/dashboard/faqs',
    },
  ]
  const remaining = steps.filter((step) => !step.done).length

  return (
    <>
      <PageHeader
        title={firstName ? `Welcome, ${firstName}` : 'Welcome'}
        description={`Here's how ${business.name} is set up.`}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <AnalyticsCard label="Agents" value={counts.agents} icon={Bot} href="/dashboard/agents" />
        <AnalyticsCard label="Services" value={counts.services} icon={ClipboardList} href="/dashboard/services" />
        <AnalyticsCard label="FAQs" value={counts.faqs} icon={MessageCircleQuestion} href="/dashboard/faqs" />
      </div>

      <section className="card-raised mt-6 p-6">
        <h2 className="text-[15px] font-semibold">{remaining === 0 ? "You're all set up" : 'Get set up'}</h2>
        <p className="mt-1 text-[13px] text-slate-400">
          {remaining === 0
            ? 'Your agent has everything it needs to answer callers.'
            : `${remaining} of ${steps.length} steps left. The more your agent knows, the better it answers.`}
        </p>
        <ol className="mt-4 divide-y divide-white/[0.06]">
          {steps.map((step) => (
            <li key={step.href}>
              <Link href={step.href} className="group flex items-center gap-3 py-3">
                {step.done ? (
                  <CircleCheck className="h-5 w-5 shrink-0 text-brand-400" aria-hidden />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-slate-600" aria-hidden />
                )}
                <span className="min-w-0 flex-1">
                  <span className={cn('block text-[13px] font-medium', step.done ? 'text-slate-400' : 'text-slate-100')}>
                    {step.title}
                    {step.done && <span className="sr-only"> (done)</span>}
                  </span>
                  <span className="block text-[12px] text-slate-500">{step.description}</span>
                </span>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-slate-600 transition-transform group-hover:translate-x-0.5"
                  aria-hidden
                />
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
