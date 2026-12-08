import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const VARIANTS = {
  success: 'border-brand-500/30 bg-brand-500/10 text-brand-300',
  neutral: 'border-white/10 bg-white/5 text-slate-400',
} as const

type BadgeProps = {
  variant?: keyof typeof VARIANTS
  className?: string
  children: ReactNode
}

export default function Badge({ variant = 'neutral', className, children }: BadgeProps) {
  return <span className={cn('badge', VARIANTS[variant], className)}>{children}</span>
}
