'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { login } from '@/app/(auth)/actions'
import Alert from '@/components/ui/Alert'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { loginSchema, type LoginInput } from '@/validations'

export default function LoginForm({ next }: { next?: string }) {
  const router = useRouter()
  const [serverError, setServerError] = useState<string>()
  const [pending, startTransition] = useTransition()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) })

  const onSubmit = handleSubmit((values) => {
    setServerError(undefined)
    startTransition(async () => {
      const result = await login(values, next)
      if (result.error) setServerError(result.error)
      else if (result.redirectTo) startTransition(() => router.replace(result.redirectTo!))
    })
  })

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <Input
        label="Password"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register('password')}
      />
      {serverError && <Alert>{serverError}</Alert>}
      <Button type="submit" loading={pending} className="w-full">
        Log in
      </Button>
    </form>
  )
}
