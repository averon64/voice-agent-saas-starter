import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type TextareaProps = ComponentProps<'textarea'> & {
  label?: string
  hint?: string
  error?: string
}

/** Multi-line text input with an optional label, hint and error message. Works with react-hook-form's register(). */
export default function Textarea({ label, hint, error, id, name, rows = 3, className, ...props }: TextareaProps) {
  const fieldId = id ?? name
  const hintId = hint && fieldId ? `${fieldId}-hint` : undefined
  const errorId = error && fieldId ? `${fieldId}-error` : undefined

  return (
    <div>
      {label && (
        <label htmlFor={fieldId} className="label-text">
          {label}
        </label>
      )}
      <textarea
        id={fieldId}
        name={name}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}
        className={cn('input-field resize-y leading-relaxed', error && 'border-red-500/50', className)}
        {...props}
      />
      {hint && !error && (
        <p id={hintId} className="mt-1 text-[11px] text-slate-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="error-text">
          {error}
        </p>
      )}
    </div>
  )
}
