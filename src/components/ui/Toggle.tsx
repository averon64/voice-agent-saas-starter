import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type ToggleProps = Omit<ComponentProps<'input'>, 'type'> & {
  label: string
  description?: string
}

/** On/off switch built on a checkbox, so it works with react-hook-form's register(). */
export default function Toggle({ label, description, id, name, className, ...props }: ToggleProps) {
  const inputId = id ?? name

  return (
    <label htmlFor={inputId} className={cn('flex cursor-pointer items-start gap-3', className)}>
      <input id={inputId} name={name} type="checkbox" role="switch" className="peer sr-only" {...props} />
      <span
        aria-hidden
        className="relative mt-0.5 h-5 w-9 shrink-0 rounded-full bg-white/10 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-brand-500 peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-400/60"
      />
      <span>
        <span className="block text-[13px] font-medium text-slate-200">{label}</span>
        {description && <span className="block text-[12px] text-slate-400">{description}</span>}
      </span>
    </label>
  )
}
