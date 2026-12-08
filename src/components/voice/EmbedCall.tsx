'use client'

import { Mic, MicOff, Phone, PhoneOff } from 'lucide-react'
import TranscriptPanel from '@/components/voice/TranscriptPanel'
import VoiceOrb, { type OrbState } from '@/components/voice/VoiceOrb'
import Button from '@/components/ui/Button'
import { useRealtimeVoice } from '@/hooks/useRealtimeVoice'
import { cn } from '@/lib/utils'

type EmbedCallProps = {
  businessId: string
  token: string
  businessName: string
  agentName: string
}

/** The call window inside the website widget, sized for a small iframe. */
export default function EmbedCall({ businessId, token, businessName, agentName }: EmbedCallProps) {
  const call = useRealtimeVoice({ businessId, token })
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
    idle: 'Press the button to talk with us using your microphone.',
    connecting: 'Connecting…',
    active: call.activity.agentSpeaking ? 'Speaking…' : call.muted ? 'Your microphone is muted.' : 'Listening…',
    ended: 'Call ended. Thanks for calling!',
    error: call.error,
  }[call.status]

  return (
    <div className="flex h-screen flex-col bg-[#0d1518] p-5">
      <div className="flex flex-col items-center text-center">
        <VoiceOrb state={orb} />
        <h1 className="mt-3 text-[15px] font-semibold">{businessName}</h1>
        <p role="status" className={cn('mt-1 text-[13px]', call.status === 'error' ? 'text-red-300' : 'text-slate-400')}>
          {status}
        </p>
      </div>

      <div className="mt-4 min-h-0 flex-1">
        {call.transcript.length > 0 && (
          <TranscriptPanel entries={call.transcript} agentName={agentName} follow={live} className="max-h-full" />
        )}
      </div>

      <div className="mt-4 flex justify-center gap-2">
        {live ? (
          <>
            <Button variant="secondary" onClick={call.toggleMute} disabled={call.status !== 'active'} aria-pressed={call.muted}>
              {call.muted ? <MicOff className="h-4 w-4" aria-hidden /> : <Mic className="h-4 w-4" aria-hidden />}
              {call.muted ? 'Unmute' : 'Mute'}
            </Button>
            <Button variant="danger" onClick={call.stop}>
              <PhoneOff className="h-4 w-4" aria-hidden />
              End call
            </Button>
          </>
        ) : (
          <Button onClick={call.start} className="px-5">
            <Phone className="h-4 w-4" aria-hidden />
            {call.status === 'idle' ? 'Start call' : 'Call again'}
          </Button>
        )}
      </div>
      <p className="mt-3 text-center text-[10px] leading-snug text-slate-600">
        Calls are answered by an AI assistant and transcribed for {businessName}.
      </p>
    </div>
  )
}
