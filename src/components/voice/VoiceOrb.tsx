import { Loader2, Mic } from 'lucide-react'
import Waveform from '@/components/voice/Waveform'
import { cn } from '@/lib/utils'

export type OrbState = 'idle' | 'connecting' | 'listening' | 'speaking'

/** The round call indicator: pulses while listening, glows with a waveform while the agent speaks. */
export default function VoiceOrb({ state }: { state: OrbState }) {
  return (
    <div className="relative h-14 w-14 shrink-0">
      {state === 'listening' && <span aria-hidden className="pulse-ring absolute inset-0 rounded-full bg-brand-500/30" />}
      <div
        className={cn(
          'gradient-green relative flex h-14 w-14 items-center justify-center rounded-full text-white shadow-glow-green',
          state === 'speaking' && 'animate-glow',
          state === 'idle' && 'opacity-80',
        )}
      >
        {state === 'connecting' && <Loader2 className="h-6 w-6 animate-spin" aria-hidden />}
        {state === 'speaking' && <Waveform active />}
        {(state === 'idle' || state === 'listening') && <Mic className="h-6 w-6" aria-hidden />}
      </div>
    </div>
  )
}
