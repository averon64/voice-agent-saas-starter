import type { Metadata } from 'next'
import Link from 'next/link'
import Script from 'next/script'
import { APP_NAME } from '@/constants'
import { idSchema } from '@/validations'

export const metadata: Metadata = { title: 'Widget preview', robots: { index: false } }

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/** A page with the website widget on it, to try it the way visitors see it. */
export default async function WidgetDemoPage({ searchParams }: Props) {
  const params = await searchParams
  const requested = typeof params.business === 'string' ? params.business : ''
  const business = requested || process.env.NEXT_PUBLIC_DEMO_BUSINESS_ID || ''
  const valid = idSchema.safeParse(business).success

  return (
    <main className="gradient-mesh min-h-screen px-6 py-16">
      <div className="mx-auto max-w-2xl">
        <p className="text-[13px] font-semibold text-brand-400">{APP_NAME}</p>
        <h1 className="mt-2 text-2xl font-semibold">Widget preview</h1>
        {valid ? (
          <p className="mt-3 text-[14px] leading-relaxed text-slate-400">
            This page shows your website widget the way visitors will see it. Press the button in the corner to start
            a call. If no button appears, check that the widget is switched on and has an active agent.
          </p>
        ) : (
          <p className="mt-3 text-[14px] leading-relaxed text-slate-400">
            Open this page from the Widget settings in your dashboard to preview your widget.
          </p>
        )}
        <Link href="/dashboard/widget" className="btn-secondary mt-6">
          Back to widget settings
        </Link>
      </div>
      {valid && <Script src="/widget.js" data-business={business} strategy="afterInteractive" />}
    </main>
  )
}
