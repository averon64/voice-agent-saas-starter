'use client'

import { useState } from 'react'
import { Check, Copy, ExternalLink } from 'lucide-react'
import FormSection from '@/components/dashboard/FormSection'
import Alert from '@/components/ui/Alert'
import Button from '@/components/ui/Button'

type EmbedCodeProps = {
  snippet: string
  previewUrl: string
  /** Whether the widget is saved and switched on. */
  live: boolean
}

/** The script tag to paste into a website, with copy and preview buttons. */
export default function EmbedCode({ snippet, previewUrl, live }: EmbedCodeProps) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(snippet)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard access can be blocked; the code is still there to select by hand.
    }
  }

  return (
    <FormSection
      title="Add it to your website"
      description="Paste this code just before the closing </body> tag of every page that should show the call button."
    >
      {!live && (
        <Alert variant="warning">The widget isn&apos;t switched on and saved yet, so the button won&apos;t appear.</Alert>
      )}
      <pre className="overflow-x-auto rounded-lg border border-white/10 bg-black/30 p-3 text-[12px] leading-relaxed text-slate-200">
        <code>{snippet}</code>
      </pre>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={copy}>
          {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
          {copied ? 'Copied' : 'Copy code'}
        </Button>
        <a href={previewUrl} target="_blank" rel="noreferrer" className="btn-secondary">
          <ExternalLink className="h-4 w-4" aria-hidden />
          Open preview
        </a>
      </div>
    </FormSection>
  )
}
