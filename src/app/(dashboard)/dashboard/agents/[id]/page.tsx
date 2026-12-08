import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import AgentEditor from '@/components/dashboard/AgentEditor'
import NoBusiness from '@/components/dashboard/NoBusiness'
import PageHeader from '@/components/dashboard/PageHeader'
import VoiceWidget from '@/components/voice/VoiceWidget'
import { getAccount } from '@/lib/session'
import { getAgent } from '@/services/agents'
import { idSchema } from '@/validations'

export const metadata: Metadata = { title: 'Edit agent' }

type Props = {
  params: Promise<{ id: string }>
}

export default async function AgentPage({ params }: Props) {
  const { id } = await params
  if (!idSchema.safeParse(id).success) notFound()

  const { supabase, business } = await getAccount()
  if (!business) return <NoBusiness />

  const { data: agent, error } = await getAgent(supabase, business.id, id)
  if (error) throw error
  if (!agent) notFound()

  return (
    <>
      <Link
        href="/dashboard/agents"
        className="mb-4 inline-flex items-center gap-1.5 text-[13px] text-slate-400 hover:text-slate-200"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        All agents
      </Link>
      <PageHeader title={agent.name} description="Set how this agent sounds and behaves on calls." />
      {process.env.NEXT_PUBLIC_ENABLE_VOICE !== 'false' && (
        <div className="mb-6">
          <VoiceWidget agentId={agent.id} agentName={agent.name} />
        </div>
      )}
      <AgentEditor agent={agent} />
    </>
  )
}
