'use client'

import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { saveService } from '@/app/(dashboard)/dashboard/services/actions'
import Alert from '@/components/ui/Alert'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import Toggle from '@/components/ui/Toggle'
import type { Service } from '@/types'
import { serviceSchema, type ServiceInput } from '@/validations'

// An empty price field means "no fixed price".
const toNullableNumber = (value: unknown) =>
  value === '' || value === null || value === undefined ? null : Number(value)

type ServiceFormProps = {
  /** The service to edit, or null to add a new one. */
  service: Service | null
  onDone: () => void
}

export default function ServiceForm({ service, onDone }: ServiceFormProps) {
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ServiceInput>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: service?.name ?? '',
      description: service?.description ?? '',
      duration_minutes: service?.duration_minutes ?? 30,
      price: service?.price ?? null,
      is_active: service?.is_active ?? true,
    },
  })

  const onSubmit = handleSubmit((values) => {
    setError(undefined)
    startTransition(async () => {
      const result = await saveService(service?.id ?? null, values)
      if (result?.error) setError(result.error)
      else onDone()
    })
  })

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Input label="Name" placeholder="Oil change" error={errors.name?.message} {...register('name')} />
      <Textarea
        label="Description"
        rows={2}
        placeholder="What's included"
        error={errors.description?.message}
        {...register('description')}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Length (minutes)"
          type="number"
          inputMode="numeric"
          min={5}
          max={1440}
          step={5}
          error={errors.duration_minutes?.message}
          {...register('duration_minutes', { valueAsNumber: true })}
        />
        <Input
          label="Price"
          type="number"
          inputMode="decimal"
          min={0}
          step="0.01"
          hint="Leave empty if it varies."
          error={errors.price?.message}
          {...register('price', { setValueAs: toNullableNumber })}
        />
      </div>
      <Toggle
        label="Offer this service"
        description="Your agent won't mention services that are switched off."
        {...register('is_active')}
      />
      {error && <Alert>{error}</Alert>}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={pending}>
          {service ? 'Save changes' : 'Add service'}
        </Button>
      </div>
    </form>
  )
}
