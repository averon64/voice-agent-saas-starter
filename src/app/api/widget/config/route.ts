import { NextResponse, type NextRequest } from 'next/server'
import { hostOf, isAllowedHost } from '@/lib/domains'
import { createAdminClient } from '@/lib/supabase/admin'
import { getAgent } from '@/services/agents'
import { getWidget } from '@/services/widgets'
import { idSchema } from '@/validations'

const noStore = { 'Cache-Control': 'no-store' }

/**
 * What the loader script needs to draw the widget button on a business's website. Answers
 * { active: false } when the widget is off, has no active agent, or isn't allowed on the requesting site.
 */
export async function GET(request: NextRequest) {
  const businessId = request.nextUrl.searchParams.get('business') ?? ''
  if (!idSchema.safeParse(businessId).success) return NextResponse.json({ active: false }, { status: 400, headers: noStore })

  let admin
  try {
    admin = createAdminClient()
  } catch {
    return NextResponse.json({ active: false }, { status: 503, headers: noStore })
  }

  const { data: widget } = await getWidget(admin, businessId)
  const { data: agent } = widget?.agent_id ? await getAgent(admin, businessId, widget.agent_id) : { data: null }

  // Cross-site requests carry an Origin header; same-site ones (the preview page) don't.
  const site = hostOf(request.headers.get('origin'))
  const ownHost = request.headers.get('host')?.split(':')[0]
  const allowedHere = !site || site === ownHost || isAllowedHost(site, widget?.allowed_domains ?? [])

  if (!widget?.is_active || !agent?.is_active || !allowedHere) {
    return NextResponse.json({ active: false }, { headers: noStore })
  }
  return NextResponse.json(
    {
      active: true,
      color: widget.primary_color,
      position: widget.position,
      launcherText: widget.launcher_text,
      agentName: agent.name,
    },
    { headers: noStore },
  )
}
