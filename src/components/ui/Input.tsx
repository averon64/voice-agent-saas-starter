import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type InputProps = ComponentProps<'input'> & {
  label?: string
  error?: string
}

/** Text input with an optional label and error message. Works with react-hook-form's register(). */
export default function Input({ label, error, id, name, className, ...props }: InputProps) {
  const inputId = id ?? name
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
        aria-describedby={errorId}
        className={cn('input-field', error && 'border-red-500/50', className)}
        {...props}
      />
      {error && (
        <p id={errorId} className="error-text">
          {error}
        </p>
      )}
    </div>
  )
}
