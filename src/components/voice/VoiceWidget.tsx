'use client'

import { Mic, MicOff, Phone, PhoneOff } from 'lucide-react'
import TranscriptPanel from '@/components/voice/TranscriptPanel'
import VoiceOrb, { type OrbState } from '@/components/voice/VoiceOrb'
import Button from '@/components/ui/Button'
import { useRealtimeVoice } from '@/hooks/useRealtimeVoice'
import { cn } from '@/lib/utils'

type VoiceWidgetProps = {
  agentId: string
  agentName: string
}

/** A test call with an agent, from the dashboard: call controls and a live transcript. */
export default function VoiceWidget({ agentId, agentName }: VoiceWidgetProps) {
  const call = useRealtimeVoice({ agentId })
  const live = call.status === 'connecting' || call.status === 'active'

  const orb: OrbState =
    call.status === 'connecting'
      ? 'connecting'
      : call.status === 'active'
        ? call.activity.agentSpeaking
          ? 'speaking'
          : 'listening'
        : 'idle'

  const status = {
    idle: `Talk to ${agentName} using your microphone. Calls use the last saved settings.`,
    connecting: 'Connecting…',
    active: call.activity.agentSpeaking ? `${agentName} is speaking…` : call.muted ? 'Your microphone is muted.' : 'Listening…',
    ended: 'Call ended. You can find the transcript under Conversations.',
    error: call.error,
  }[call.status]

  return (
    <section className="card-raised p-5">
      <div className="flex flex-wrap items-center gap-4">
        <VoiceOrb state={orb} />
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-semibold">Test call</h2>
          <p role="status" className={cn('text-[13px]', call.status === 'error' ? 'text-red-300' : 'text-slate-400')}>
            {status}
          </p>
        </div>
        <div className="flex gap-2">
          {live ? (
            <>
              <Button
                variant="secondary"
                onClick={call.toggleMute}
                disabled={call.status !== 'active'}
                aria-pressed={call.muted}
              >
                {call.muted ? <MicOff className="h-4 w-4" aria-hidden /> : <Mic className="h-4 w-4" aria-hidden />}
                {call.muted ? 'Unmute' : 'Mute'}
              </Button>
              <Button variant="danger" onClick={call.stop}>
                <PhoneOff className="h-4 w-4" aria-hidden />
                End call
              </Button>
            </>
          ) : (
            <Button onClick={call.start}>
              <Phone className="h-4 w-4" aria-hidden />
              {call.status === 'idle' ? 'Start call' : 'Call again'}
            </Button>
          )}
        </div>
      </div>
      {call.transcript.length > 0 && (
        <div className="mt-5 border-t border-white/[0.06] pt-4">
          <TranscriptPanel entries={call.transcript} agentName={agentName} follow={live} />
        </div>
      )}
    </section>
  )
}
