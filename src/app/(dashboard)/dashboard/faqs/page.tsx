import type { Metadata } from 'next'
import FaqsManager from '@/components/dashboard/FaqsManager'
import NoBusiness from '@/components/dashboard/NoBusiness'
import PageHeader from '@/components/dashboard/PageHeader'
import { getAccount } from '@/lib/session'
import { listFaqs } from '@/services/faqs'

export const metadata: Metadata = { title: 'FAQs' }

export default async function FaqsPage() {
  const { supabase, business } = await getAccount()
  if (!business) return <NoBusiness />

  const { data: faqs, error } = await listFaqs(supabase, business.id)
  if (error) throw error

  return (
    <>
      <PageHeader
        title="FAQs"
        description="Questions callers often ask, with the answers you want your agent to give."
      />
      <FaqsManager faqs={faqs} />
    </>
  )
}
