import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type SelectProps = ComponentProps<'select'> & {
  label?: string
  error?: string
  options: readonly { value: string; label: string }[]
}

/** Dropdown with an optional label and error message. Works with react-hook-form's register(). */
export default function Select({ label, error, options, id, name, className, ...props }: SelectProps) {
  const selectId = id ?? name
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
        aria-describedby={errorId}
        className={cn('input-field', error && 'border-red-500/50', className)}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={errorId} className="error-text">
          {error}
        </p>
      )}
    </div>
  )
}
