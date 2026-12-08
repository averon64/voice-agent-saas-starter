import { cn } from '@/lib/utils'

/** Animated bars while audio is playing; flat when it isn't. */
export default function Waveform({ active, className }: { active: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn('flex h-5 items-center gap-0.5', className)}>
      {Array.from({ length: 5 }, (_, index) => (
        <span
          key={index}
          className={cn('w-0.5 rounded-full bg-current', active ? 'waveform-bar h-4 bg-current' : 'h-1 opacity-60')}
        />
      ))}
    </span>
  )
}
