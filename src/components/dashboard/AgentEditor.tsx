'use client'

import { useState, useTransition } from 'react'
import { useForm, type Path } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { removeAgent, saveAgent } from '@/app/(dashboard)/dashboard/agents/actions'
import DeleteButton from '@/components/dashboard/DeleteButton'
import FormFooter from '@/components/dashboard/FormFooter'
import FormSection from '@/components/dashboard/FormSection'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Textarea from '@/components/ui/Textarea'
import Toggle from '@/components/ui/Toggle'
import { isLanguage, isVoice, LANGUAGE_OPTIONS, VOICE_OPTIONS } from '@/constants'
import { withInitialValue } from '@/lib/forms'
import type { ActionResult, Agent } from '@/types'
import { agentSchema, type AgentInput } from '@/validations'

export default function AgentEditor({ agent }: { agent: Agent }) {
  const [result, setResult] = useState<ActionResult>()
  const [pending, startTransition] = useTransition()
  const {
    register,
    getValues,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<AgentInput>({
    resolver: zodResolver(agentSchema),
    defaultValues: {
      name: agent.name,
      voice: isVoice(agent.voice) ? agent.voice : 'alloy',
      language: isLanguage(agent.language) ? agent.language : 'en',
      greeting: agent.greeting ?? '',
      instructions: agent.instructions ?? '',
      is_active: agent.is_active,
    },
  })
  const field = (name: Path<AgentInput>) => withInitialValue(register(name), getValues(name))

  const onSubmit = handleSubmit((values) => {
    setResult(undefined)
    startTransition(async () => {
      const outcome = await saveAgent(agent.id, values)
      setResult(outcome)
      if (!outcome.error) reset(values)
    })
  })

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <FormSection title="Basics">
        <Input label="Name" error={errors.name?.message} {...field('name')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Voice" options={VOICE_OPTIONS} error={errors.voice?.message} {...field('voice')} />
          <Select
            label="Language"
            options={LANGUAGE_OPTIONS}
            hint="The language it speaks with callers."
            error={errors.language?.message}
            {...field('language')}
          />
        </div>
        <Toggle label="Active" description="Paused agents don't answer calls." {...field('is_active')} />
      </FormSection>

      <FormSection
        title="Conversation"
        description="Your agent also knows your business details, opening hours, services and FAQs, so there's no need to repeat them here."
      >
        <Textarea
          label="Greeting"
          rows={2}
          hint="The first thing it says when a call starts."
          error={errors.greeting?.message}
          {...field('greeting')}
        />
        <Textarea
          label="Instructions"
          rows={10}
          hint="How it should behave: its tone, what to ask before booking, and anything it must never do."
          error={errors.instructions?.message}
          {...field('instructions')}
        />
      </FormSection>

      <FormFooter result={result} isDirty={isDirty} pending={pending} submitLabel="Save changes">
        <DeleteButton itemType="agent" itemName={agent.name} onDelete={() => removeAgent(agent.id)} />
      </FormFooter>
    </form>
  )
}
