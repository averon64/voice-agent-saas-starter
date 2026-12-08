import type { Metadata } from 'next'
import NoBusiness from '@/components/dashboard/NoBusiness'
import PageHeader from '@/components/dashboard/PageHeader'
import ServicesManager from '@/components/dashboard/ServicesManager'
import { getAccount } from '@/lib/session'
import { listServices } from '@/services/services'

export const metadata: Metadata = { title: 'Services' }

export default async function ServicesPage() {
  const { supabase, business } = await getAccount()
  if (!business) return <NoBusiness />

  const { data: services, error } = await listServices(supabase, business.id)
  if (error) throw error

  return (
    <>
      <PageHeader
        title="Services"
        description="What you offer, how long it takes and what it costs. Your agent uses this to answer questions and book appointments."
      />
      <ServicesManager services={services} />
    </>
  )
}
