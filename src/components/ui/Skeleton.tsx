import { cn } from '@/lib/utils'

/** Shimmering placeholder block shown while content loads. */
export default function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('shimmer-bg rounded-lg', className)} />
}
