import Link from 'next/link'
import EmptyState from '@/components/ui/EmptyState'

/** Shown inside the dashboard when a page calls notFound(), such as a deleted agent. */
export default function DashboardNotFound() {
  return (
    <EmptyState
      title="Not found"
      description="This page doesn't exist, or what you're looking for was deleted."
      action={
        <Link href="/dashboard" className="btn-secondary">
          Back to overview
        </Link>
      }
    />
  )
}
