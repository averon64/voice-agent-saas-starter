import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'

type AnalyticsCardProps = {
  label: string
  value: number | string
  icon?: LucideIcon
  /** Makes the whole card a link. */
  href?: string
}

/** A single headline number, such as a count on the dashboard overview. */
export default function AnalyticsCard({ label, value, icon: Icon, href }: AnalyticsCardProps) {
  const content = (
    <>
      <div className="flex items-center justify-between text-slate-400">
        <span className="text-[11px] font-semibold uppercase tracking-wider">{label}</span>
        {Icon && <Icon className="h-4 w-4" aria-hidden />}
      </div>
      <p className="mt-2 text-2xl font-semibold text-slate-100">{value}</p>
    </>
  )

  return href ? (
    <Link href={href} className="card-surface block p-5">
      {content}
    </Link>
  ) : (
    <div className="card-surface p-5">{content}</div>
  )
}
