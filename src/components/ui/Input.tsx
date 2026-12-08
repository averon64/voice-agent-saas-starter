import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type InputProps = ComponentProps<'input'> & {
  label?: string
  hint?: string
  error?: string
}

/** Text input with an optional label, hint and error message. Works with react-hook-form's register(). */
export default function Input({ label, hint, error, id, name, className, ...props }: InputProps) {
  const inputId = id ?? name
  const hintId = hint && inputId ? `${inputId}-hint` : undefined
  const errorId = error && inputId ? `${inputId}-error` : undefined

  return (
    <div>
      {label && (
        <label htmlFor={inputId} className="label-text">
          {label}
        </label>
      )}
      <input
        id={inputId}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}
        className={cn('input-field', error && 'border-red-500/50', className)}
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
