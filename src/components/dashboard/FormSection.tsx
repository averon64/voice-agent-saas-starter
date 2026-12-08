import type { ReactNode } from 'react'

type FormSectionProps = {
  title: string
  description?: string
  children: ReactNode
}

/** A titled card that groups related fields in a long form. */
export default function FormSection({ title, description, children }: FormSectionProps) {
  return (
    <section className="card-raised p-6">
      <h2 className="text-[15px] font-semibold">{title}</h2>
      {description && <p className="mt-1 text-[13px] text-slate-400">{description}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  )
}
