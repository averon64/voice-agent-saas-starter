'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { signup } from '@/app/(auth)/actions'
import Alert from '@/components/ui/Alert'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import { INDUSTRY_OPTIONS } from '@/constants'
import type { ActionResult } from '@/types'
import { signupSchema, type SignupInput } from '@/validations'

export default function SignupForm() {
  const router = useRouter()
  const [result, setResult] = useState<ActionResult>()
  const [pending, startTransition] = useTransition()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: { industry: 'receptionist' },
  })

  const onSubmit = handleSubmit((values) => {
    setResult(undefined)
    startTransition(async () => {
      const outcome = await signup(values)
      setResult(outcome)
      // Signed in straight away when email confirmation is off.
      if (outcome.redirectTo) startTransition(() => router.replace(outcome.redirectTo!))
    })
  })

  if (result?.message) return <Alert variant="success">{result.message}</Alert>

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Input label="Your name" autoComplete="name" error={errors.fullName?.message} {...register('fullName')} />
      <Input
        label="Business name"
        autoComplete="organization"
        error={errors.businessName?.message}
        {...register('businessName')}
      />
      <Select label="Industry" options={INDUSTRY_OPTIONS} error={errors.industry?.message} {...register('industry')} />
      <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <Input
        label="Password"
        type="password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register('password')}
      />
      {result?.error && <Alert>{result.error}</Alert>}
      <Button type="submit" loading={pending} className="w-full">
        Create account
      </Button>
    </form>
  )
}
