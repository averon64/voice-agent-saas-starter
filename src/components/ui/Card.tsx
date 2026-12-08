import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

export default function Card({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('card-surface p-6', className)} {...props} />
}
