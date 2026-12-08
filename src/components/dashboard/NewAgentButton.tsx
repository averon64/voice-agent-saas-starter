'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus } from 'lucide-react'
import { createAgent } from '@/app/(dashboard)/dashboard/agents/actions'
import Alert from '@/components/ui/Alert'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import Modal from '@/components/ui/Modal'
import Select from '@/components/ui/Select'
import { VOICE_OPTIONS } from '@/constants'
import { newAgentSchema, type NewAgentInput } from '@/validations'

export default function NewAgentButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" aria-hidden />
        New agent
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Create a voice agent">
        <NewAgentForm onCancel={() => setOpen(false)} />
      </Modal>
    </>
  )
}

function NewAgentForm({ onCancel }: { onCancel: () => void }) {
  const router = useRouter()
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NewAgentInput>({
    resolver: zodResolver(newAgentSchema),
    defaultValues: { name: '', voice: 'alloy' },
  })

  const onSubmit = handleSubmit((values) => {
    setError(undefined)
    startTransition(async () => {
      const result = await createAgent(values)
      if (result.error) setError(result.error)
      else if (result.redirectTo) startTransition(() => router.push(result.redirectTo!))
    })
  })

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Input label="Name" placeholder="Front desk" error={errors.name?.message} {...register('name')} />
      <Select label="Voice" options={VOICE_OPTIONS} error={errors.voice?.message} {...register('voice')} />
      <p className="text-[12px] text-slate-400">
        It starts with a greeting and instructions for your industry. You can change everything on the next screen.
      </p>
      {error && <Alert>{error}</Alert>}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={pending}>
          Create agent
        </Button>
      </div>
    </form>
  )
}
