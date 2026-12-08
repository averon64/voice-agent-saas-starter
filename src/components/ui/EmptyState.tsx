import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'

type EmptyStateProps = {
  icon?: LucideIcon
  title: string
  description?: string
  action?: ReactNode
}

export default function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="card-raised flex flex-col items-center px-6 py-12 text-center">
      {Icon && (
        <div className="mb-4 rounded-full bg-brand-500/10 p-3 text-brand-400">
          <Icon className="h-6 w-6" aria-hidden />
        </div>
      )}
      <h2 className="text-[15px] font-semibold">{title}</h2>
      {description && <p className="mt-1 max-w-sm text-[13px] text-slate-400">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
