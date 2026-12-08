'use client'

import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

/** A live transcript entry, or a line from a saved transcript (which has no id and is always done). */
type Line = { role: 'user' | 'assistant'; text: string; id?: string; done?: boolean }

type TranscriptPanelProps = {
  entries: Line[]
  agentName: string
  /** Keep the newest line in view as the transcript grows. */
  follow?: boolean
  className?: string
}

/** Chat-style transcript of a call: the caller on the right, the agent on the left. */
export default function TranscriptPanel({ entries, agentName, follow = false, className }: TranscriptPanelProps) {
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (follow && container.current) container.current.scrollTop = container.current.scrollHeight
  }, [entries, follow])

  const visible = entries.filter((entry) => entry.text || entry.done === false)

  return (
    <div
      ref={container}
      role="log"
      aria-live="polite"
      className={cn('max-h-80 space-y-3 overflow-y-auto pr-1', className)}
    >
      {visible.map((entry, index) => (
        <div key={entry.id ?? index} className={cn('flex', entry.role === 'user' ? 'justify-end' : 'justify-start')}>
          <div
            className={cn(
              'max-w-[85%] rounded-xl px-3 py-2 text-[13px] leading-relaxed',
              entry.role === 'user' ? 'bg-brand-500/15 text-slate-100' : 'bg-white/5 text-slate-200',
            )}
          >
            <span className="mb-0.5 block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              {entry.role === 'user' ? 'Caller' : agentName}
            </span>
            {entry.text || <span className="text-slate-500">…</span>}
          </div>
        </div>
      ))}
    </div>
  )
}
