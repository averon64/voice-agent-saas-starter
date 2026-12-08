import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type SelectProps = ComponentProps<'select'> & {
  label?: string
  hint?: string
  error?: string
  options: readonly { value: string; label: string }[]
}

/** Dropdown with an optional label, hint and error message. Works with react-hook-form's register(). */
export default function Select({ label, hint, error, options, id, name, className, ...props }: SelectProps) {
  const selectId = id ?? name
  const hintId = hint && selectId ? `${selectId}-hint` : undefined
  const errorId = error && selectId ? `${selectId}-error` : undefined

  return (
    <div>
      {label && (
        <label htmlFor={selectId} className="label-text">
          {label}
        </label>
      )}
      <select
        id={selectId}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={[hintId, errorId].filter(Boolean).join(' ') || undefined}
        className={cn('input-field', error && 'border-red-500/50', className)}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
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
