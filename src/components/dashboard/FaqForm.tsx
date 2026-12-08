'use client'

import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { saveFaq } from '@/app/(dashboard)/dashboard/faqs/actions'
import Alert from '@/components/ui/Alert'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Textarea from '@/components/ui/Textarea'
import type { Faq } from '@/types'
import { faqSchema, type FaqInput } from '@/validations'

type FaqFormProps = {
  /** The FAQ to edit, or null to add a new one. */
  faq: Faq | null
  onDone: () => void
}

export default function FaqForm({ faq, onDone }: FaqFormProps) {
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FaqInput>({
    resolver: zodResolver(faqSchema),
    defaultValues: { question: faq?.question ?? '', answer: faq?.answer ?? '' },
  })

  const onSubmit = handleSubmit((values) => {
    setError(undefined)
    startTransition(async () => {
      const result = await saveFaq(faq?.id ?? null, values)
      if (result?.error) setError(result.error)
      else onDone()
    })
  })

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Input
        label="Question"
        placeholder="Do you take walk-ins?"
        error={errors.question?.message}
        {...register('question')}
      />
      <Textarea
        label="Answer"
        rows={4}
        hint="Write it the way you'd say it on the phone."
        error={errors.answer?.message}
        {...register('answer')}
      />
      {error && <Alert>{error}</Alert>}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={pending}>
          {faq ? 'Save changes' : 'Add FAQ'}
        </Button>
      </div>
    </form>
  )
}
