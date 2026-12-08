import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import Alert from '@/components/ui/Alert'
import Button from '@/components/ui/Button'
import type { ActionResult } from '@/types'

type FormFooterProps = {
  result?: ActionResult
  /** Hides the success note once the form is edited again. */
  isDirty: boolean
  pending: boolean
  submitLabel: string
  /** Shown on the left, such as a delete button. */
  children?: ReactNode
}

/** Save button with the outcome of the last save next to it. */
export default function FormFooter({ result, isDirty, pending, submitLabel, children }: FormFooterProps) {
  return (
    <div className="space-y-3">
      {result?.error && <Alert>{result.error}</Alert>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>{children}</div>
        <div className="flex items-center gap-3">
          {result?.message && !isDirty && (
            <span role="status" className="inline-flex items-center gap-1 text-[13px] text-brand-400">
              <Check className="h-4 w-4" aria-hidden />
              {result.message}
            </span>
          )}
          <Button type="submit" loading={pending}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
