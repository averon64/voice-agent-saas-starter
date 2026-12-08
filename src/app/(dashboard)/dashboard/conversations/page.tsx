import type { Metadata } from 'next'
import { ChevronDown, MessagesSquare } from 'lucide-react'
import NoBusiness from '@/components/dashboard/NoBusiness'
import PageHeader from '@/components/dashboard/PageHeader'
import Badge from '@/components/ui/Badge'
import EmptyState from '@/components/ui/EmptyState'
import TranscriptPanel from '@/components/voice/TranscriptPanel'
import { CONVERSATION_STATUS_LABELS } from '@/constants'
import { getAccount } from '@/lib/session'
import { formatDateTime, formatSeconds } from '@/lib/time'
import { listConversations } from '@/services/conversations'
import { transcriptSchema } from '@/validations'

export const metadata: Metadata = { title: 'Conversations' }

export default async function ConversationsPage() {
  const { supabase, business } = await getAccount()
  if (!business) return <NoBusiness />

  const { data: conversations, error } = await listConversations(supabase, business.id)
  if (error) throw error

  return (
    <>
      <PageHeader title="Conversations" description="Calls with your voice agents, newest first, including test calls." />

      {conversations.length === 0 ? (
        <EmptyState
          icon={MessagesSquare}
          title="No conversations yet"
          description="Start a test call from one of your agents. Its transcript will appear here."
        />
      ) : (
        <ul className="space-y-3">
          {conversations.map((conversation) => {
            const parsed = transcriptSchema.safeParse(conversation.transcript)
            const lines = parsed.success ? parsed.data : []
            const preview = lines.find((line) => line.role === 'user')?.text ?? lines[0]?.text
            const details = [
              formatDateTime(conversation.started_at, business.timezone),
              conversation.agents?.name ?? 'Deleted agent',
              conversation.duration_seconds !== null && formatSeconds(conversation.duration_seconds),
            ].filter(Boolean)

            return (
              <li key={conversation.id} className="card-raised">
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 p-4 [&::-webkit-details-marker]:hidden">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-[14px] font-medium">{conversation.customer_name ?? 'Caller'}</h2>
                        <Badge variant={conversation.status === 'completed' ? 'success' : 'neutral'}>
                          {CONVERSATION_STATUS_LABELS[conversation.status] ?? conversation.status}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-[12px] text-slate-500">{details.join(' · ')}</p>
                      {preview && <p className="mt-1.5 line-clamp-1 text-[13px] text-slate-400">{preview}</p>}
                    </div>
                    <ChevronDown
                      className="mt-1 h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180"
                      aria-hidden
                    />
                  </summary>
                  <div className="border-t border-white/[0.06] p-4">
                    {lines.length > 0 ? (
                      <TranscriptPanel entries={lines} agentName={conversation.agents?.name ?? 'Agent'} />
                    ) : (
                      <p className="text-[13px] text-slate-500">No transcript was recorded for this call.</p>
                    )}
                  </div>
                </details>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
