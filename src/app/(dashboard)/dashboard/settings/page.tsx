import type { Metadata } from 'next'
import BusinessForm from '@/components/dashboard/BusinessForm'
import PageHeader from '@/components/dashboard/PageHeader'
import { getAccount } from '@/lib/session'
import { getTimeZoneOptions } from '@/lib/utils'

export const metadata: Metadata = { title: 'Settings' }

export default async function SettingsPage() {
  const { business, businessError } = await getAccount()

  return (
    <>
      <PageHeader title="Business settings" description="Your agent uses these details to answer callers." />
      {/* If loading the business failed, the layout shows the error; don't offer to create a second one. */}
      {!businessError && <BusinessForm business={business} timeZones={getTimeZoneOptions(business?.timezone)} />}
    </>
  )
}
