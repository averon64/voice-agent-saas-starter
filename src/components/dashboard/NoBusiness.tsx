import Link from 'next/link'
import { Building2 } from 'lucide-react'
import EmptyState from '@/components/ui/EmptyState'

/** Shown on dashboard pages that need a business when the user doesn't have one yet. */
export default function NoBusiness() {
  return (
    <EmptyState
      icon={Building2}
      title="Set up your business first"
      description="Add your business details, then you can create agents, services and FAQs."
      action={
        <Link href="/dashboard/settings" className="btn-primary">
          Go to settings
        </Link>
      }
    />
  )
}
