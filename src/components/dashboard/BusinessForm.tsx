'use client'

import { useState, useTransition } from 'react'
import { useForm, type Path } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { saveBusiness } from '@/app/(dashboard)/dashboard/settings/actions'
import FormFooter from '@/components/dashboard/FormFooter'
import FormSection from '@/components/dashboard/FormSection'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Textarea from '@/components/ui/Textarea'
import Toggle from '@/components/ui/Toggle'
import { DAY_LABELS, DAY_VALUES, DEFAULT_BUSINESS_HOURS, INDUSTRY_OPTIONS, isIndustry } from '@/constants'
import { withInitialValue } from '@/lib/forms'
import type { ActionResult, Business } from '@/types'
import { businessHoursSchema, businessSchema, type BusinessInput } from '@/validations'

type BusinessFormProps = {
  business: Business | null
  timeZones: { value: string; label: string }[]
}

function toFormValues(business: Business | null): BusinessInput {
  const industry = business?.industry
  const hours = businessHoursSchema.safeParse(business?.business_hours)
  return {
    name: business?.name ?? '',
    industry: isIndustry(industry) ? industry : 'receptionist',
    description: business?.description ?? '',
    phone: business?.phone ?? '',
    email: business?.email ?? '',
    website: business?.website ?? '',
    address: business?.address ?? '',
    timezone: business?.timezone ?? 'UTC',
    business_hours: hours.success ? hours.data : DEFAULT_BUSINESS_HOURS,
  }
}

export default function BusinessForm({ business, timeZones }: BusinessFormProps) {
  const [result, setResult] = useState<ActionResult>()
  const [pending, startTransition] = useTransition()
  const {
    register,
    getValues,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = useForm<BusinessInput>({
    resolver: zodResolver(businessSchema),
    defaultValues: toFormValues(business),
  })
  const field = (name: Path<BusinessInput>) => withInitialValue(register(name), getValues(name))
  const hours = watch('business_hours')

  const onSubmit = handleSubmit((values) => {
    setResult(undefined)
    startTransition(async () => {
      const outcome = await saveBusiness(values)
      setResult(outcome)
      if (!outcome.error) reset(values)
    })
  })

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <FormSection title="Basics">
        <Input label="Business name" autoComplete="organization" error={errors.name?.message} {...field('name')} />
        <Select label="Industry" options={INDUSTRY_OPTIONS} error={errors.industry?.message} {...field('industry')} />
        <Textarea
          label="Description"
          placeholder="What you do, who you serve, and anything callers often ask about."
          hint="Your agent uses this to describe your business."
          error={errors.description?.message}
          {...field('description')}
        />
      </FormSection>

      <FormSection title="Contact details">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Phone" type="tel" autoComplete="tel" error={errors.phone?.message} {...field('phone')} />
          <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...field('email')} />
        </div>
        <Input
          label="Website"
          type="url"
          placeholder="https://"
          autoComplete="url"
          error={errors.website?.message}
          {...field('website')}
        />
        <Input label="Address" autoComplete="street-address" error={errors.address?.message} {...field('address')} />
      </FormSection>

      <FormSection title="Opening hours" description="Your agent tells callers when you're open.">
        <Select label="Time zone" options={timeZones} error={errors.timezone?.message} {...field('timezone')} />
        <div className="divide-y divide-white/[0.06]">
          {DAY_VALUES.map((day) => {
            const dayErrors = errors.business_hours?.[day]
            const dayError = dayErrors?.closes?.message ?? dayErrors?.opens?.message
            return (
              <div key={day} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
                <Toggle label={DAY_LABELS[day]} className="w-36" {...field(`business_hours.${day}.is_open`)} />
                {hours?.[day]?.is_open ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      aria-label={`${DAY_LABELS[day]} opening time`}
                      className="input-field w-[7.5rem]"
                      {...field(`business_hours.${day}.opens`)}
                    />
                    <span className="text-[13px] text-slate-500">to</span>
                    <input
                      type="time"
                      aria-label={`${DAY_LABELS[day]} closing time`}
                      className="input-field w-[7.5rem]"
                      {...field(`business_hours.${day}.closes`)}
                    />
                  </div>
                ) : (
                  <span className="text-[13px] text-slate-500">Closed</span>
                )}
                {dayError && <p className="error-text w-full">{dayError}</p>}
              </div>
            )
          })}
        </div>
      </FormSection>

      <FormFooter
        result={result}
        isDirty={isDirty}
        pending={pending}
        submitLabel={business ? 'Save changes' : 'Create business'}
      />
    </form>
  )
}
