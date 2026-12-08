import type { Metadata } from 'next'
import Link from 'next/link'
import { headers } from 'next/headers'
import { Bot } from 'lucide-react'
import EmbedCode from '@/components/dashboard/EmbedCode'
import NoBusiness from '@/components/dashboard/NoBusiness'
import PageHeader from '@/components/dashboard/PageHeader'
import WidgetForm from '@/components/dashboard/WidgetForm'
import EmptyState from '@/components/ui/EmptyState'
import { getAccount } from '@/lib/session'
import { listAgents } from '@/services/agents'
import { getWidget } from '@/services/widgets'

export const metadata: Metadata = { title: 'Website widget' }

/** The public address of this app, for the embed code. */
async function appOrigin() {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, '')
  if (configured) return configured
  const requestHeaders = await headers()
  return `${requestHeaders.get('x-forwarded-proto') ?? 'http'}://${requestHeaders.get('host')}`
}

export default async function WidgetPage() {
  const { supabase, business } = await getAccount()
  if (!business) return <NoBusiness />

  const [widgetResult, agentsResult] = await Promise.all([getWidget(supabase, business.id), listAgents(supabase, business.id)])
  if (widgetResult.error) throw widgetResult.error
  if (agentsResult.error) throw agentsResult.error
  const widget = widgetResult.data
  const agents = agentsResult.data

  const snippet = `<script src="${await appOrigin()}/widget.js" data-business="${business.id}" async></script>`

  return (
    <>
      <PageHeader
        title="Website widget"
        description="Add a call button to your website so visitors can talk to your voice agent."
      />
      {agents.length === 0 ? (
        <EmptyState
          icon={Bot}
          title="Create an agent first"
          description="The widget connects visitors to one of your voice agents."
          action={
            <Link href="/dashboard/agents" className="btn-primary">
              Go to agents
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          <WidgetForm
            widget={widget}
            agents={agents.map((agent) => ({ value: agent.id, label: agent.is_active ? agent.name : `${agent.name} (paused)` }))}
          />
          <EmbedCode
            snippet={snippet}
            previewUrl={`/widget-demo?business=${business.id}`}
            live={Boolean(widget?.is_active)}
          />
        </div>
      )}
    </>
  )
}
