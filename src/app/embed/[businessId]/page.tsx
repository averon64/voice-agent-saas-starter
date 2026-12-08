import type { Metadata } from 'next'
import { headers } from 'next/headers'
import EmbedCall from '@/components/voice/EmbedCall'
import { hostOf, isAllowedHost } from '@/lib/domains'
import { createAdminClient } from '@/lib/supabase/admin'
import { createWidgetToken } from '@/lib/widget-token'
import { getAgent } from '@/services/agents'
import { getBusiness } from '@/services/business'
import { getWidget } from '@/services/widgets'
import { idSchema } from '@/validations'

export const metadata: Metadata = { title: 'Voice assistant', robots: { index: false } }

type Props = {
  params: Promise<{ businessId: string }>
}

function Unavailable({ reason = "This assistant isn't available right now." }: { reason?: string }) {
  return (
    <div className="flex h-screen items-center justify-center bg-[#0d1518] p-6 text-center text-[13px] text-slate-400">
      {reason}
    </div>
  )
}

/** The call window that the website widget's loader script opens in an iframe. */
export default async function EmbedPage({ params }: Props) {
  const { businessId } = await params
  if (!idSchema.safeParse(businessId).success) return <Unavailable />

  let admin
  try {
    admin = createAdminClient()
  } catch {
    return <Unavailable />
  }

  const { data: widget } = await getWidget(admin, businessId)
  if (!widget?.is_active || !widget.agent_id) return <Unavailable />
  const [{ data: business }, { data: agent }] = await Promise.all([
    getBusiness(admin, businessId),
    getAgent(admin, businessId, widget.agent_id),
  ])
  if (!business || !agent?.is_active) return <Unavailable />

  // The iframe request's Referer is the site embedding the widget. The app's own pages (the preview) always work.
  if (widget.allowed_domains.length > 0) {
    const requestHeaders = await headers()
    const site = hostOf(requestHeaders.get('referer'))
    const ownHost = requestHeaders.get('host')?.split(':')[0]
    if (!site || (site !== ownHost && !isAllowedHost(site, widget.allowed_domains))) {
      return <Unavailable reason="This assistant isn't enabled on this website." />
    }
  }

  return (
    <EmbedCall
      businessId={businessId}
      token={createWidgetToken(businessId)}
      businessName={business.name}
      agentName={agent.name}
    />
  )
}
