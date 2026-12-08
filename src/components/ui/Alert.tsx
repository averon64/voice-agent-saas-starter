import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

const VARIANTS = {
  error: 'border-red-500/30 bg-red-500/10 text-red-300',
  success: 'border-brand-500/30 bg-brand-500/10 text-brand-300',
  warning: 'border-amber-500/30 bg-amber-500/10 text-amber-200',
} as const

type AlertProps = {
  variant?: keyof typeof VARIANTS
  className?: string
  children: ReactNode
}

export default function Alert({ variant = 'error', className, children }: AlertProps) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn('rounded-lg border px-3 py-2.5 text-[13px] leading-relaxed', VARIANTS[variant], className)}
    >
      {children}
    </div>
  )
}
