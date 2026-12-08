import type { Metadata } from 'next'
import Link from 'next/link'
import { Bot } from 'lucide-react'
import NewAgentButton from '@/components/dashboard/NewAgentButton'
import NoBusiness from '@/components/dashboard/NoBusiness'
import PageHeader from '@/components/dashboard/PageHeader'
import Badge from '@/components/ui/Badge'
import EmptyState from '@/components/ui/EmptyState'
import { isLanguage, LANGUAGE_LABELS } from '@/constants'
import { getAccount } from '@/lib/session'
import { listAgents } from '@/services/agents'

export const metadata: Metadata = { title: 'Agents' }

export default async function AgentsPage() {
  const { supabase, business } = await getAccount()
  if (!business) return <NoBusiness />

  const { data: agents, error } = await listAgents(supabase, business.id)
  if (error) throw error

  return (
    <>
      <PageHeader
        title="Voice agents"
        description="Each agent answers calls for your business with its own voice, greeting and instructions."
      >
        {agents.length > 0 && <NewAgentButton />}
      </PageHeader>

      {agents.length === 0 ? (
        <EmptyState
          icon={Bot}
          title="No agents yet"
          description="Create your first voice agent. It starts with a greeting and instructions for your industry."
          action={<NewAgentButton />}
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {agents.map((agent) => (
            <li key={agent.id}>
              <Link href={`/dashboard/agents/${agent.id}`} className="card-surface block h-full p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-[15px] font-semibold">{agent.name}</h2>
                  <Badge variant={agent.is_active ? 'success' : 'neutral'}>{agent.is_active ? 'Active' : 'Paused'}</Badge>
                </div>
                <p className="mt-1 text-[12px] text-slate-400">
                  {agent.voice.charAt(0).toUpperCase() + agent.voice.slice(1)} voice ·{' '}
                  {isLanguage(agent.language) ? LANGUAGE_LABELS[agent.language] : agent.language}
                </p>
                {agent.greeting && <p className="mt-3 line-clamp-2 text-[13px] text-slate-400">“{agent.greeting}”</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
