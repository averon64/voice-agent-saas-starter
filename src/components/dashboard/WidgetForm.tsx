'use client'

import { useState, useTransition } from 'react'
import { useForm, type Path } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { saveWidget } from '@/app/(dashboard)/dashboard/widget/actions'
import FormFooter from '@/components/dashboard/FormFooter'
import FormSection from '@/components/dashboard/FormSection'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Textarea from '@/components/ui/Textarea'
import Toggle from '@/components/ui/Toggle'
import { WIDGET_POSITION_OPTIONS } from '@/constants'
import { parseDomainList } from '@/lib/domains'
import { withInitialValue } from '@/lib/forms'
import type { ActionResult, Widget } from '@/types'
import { widgetSchema, type WidgetInput } from '@/validations'

type WidgetFormProps = {
  widget: Widget | null
  agents: { value: string; label: string }[]
}

function toFormValues(widget: Widget | null, agents: WidgetFormProps['agents']): WidgetInput {
  const agentExists = agents.some((agent) => agent.value === widget?.agent_id)
  return {
    is_active: widget?.is_active ?? true,
    agent_id: agentExists && widget?.agent_id ? widget.agent_id : (agents[0]?.value ?? ''),
    launcher_text: widget?.launcher_text ?? 'Talk to us',
    primary_color: widget?.primary_color ?? '#22c55e',
    position: widget?.position === 'bottom-left' ? 'bottom-left' : 'bottom-right',
    allowed_domains: (widget?.allowed_domains ?? []).join('\n'),
  }
}

export default function WidgetForm({ widget, agents }: WidgetFormProps) {
  const [result, setResult] = useState<ActionResult>()
  const [pending, startTransition] = useTransition()
  const {
    register,
    getValues,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<WidgetInput>({
    resolver: zodResolver(widgetSchema),
    defaultValues: toFormValues(widget, agents),
  })
  const field = (name: Path<WidgetInput>) => withInitialValue(register(name), getValues(name))

  const onSubmit = handleSubmit((values) => {
    setResult(undefined)
    startTransition(async () => {
      const outcome = await saveWidget(values)
      setResult(outcome)
      // Show the domains the way they were saved (lower case, without https:// or paths).
      if (!outcome.error) reset({ ...values, allowed_domains: parseDomainList(values.allowed_domains).domains.join('\n') })
    })
  })

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <FormSection title="Call button">
        <Toggle
          label="Show the widget on my website"
          description="When it's off, the button doesn't appear and calls can't start."
          {...field('is_active')}
        />
        <Select
          label="Agent"
          options={agents}
          hint="Paused agents don't answer calls from the widget."
          error={errors.agent_id?.message}
          {...field('agent_id')}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Button text" error={errors.launcher_text?.message} {...field('launcher_text')} />
          <Select label="Position" options={WIDGET_POSITION_OPTIONS} {...field('position')} />
        </div>
        <div>
          <label htmlFor="primary_color" className="label-text">
            Button color
          </label>
          <input
            id="primary_color"
            type="color"
            className="h-9 w-16 cursor-pointer rounded-lg border border-white/10 bg-transparent p-1"
            {...field('primary_color')}
          />
          {errors.primary_color && <p className="error-text">{errors.primary_color.message}</p>}
        </div>
      </FormSection>

      <FormSection
        title="Allowed websites"
        description="Only these sites can show your widget, so others can't use your agent (and your OpenAI credits)."
      >
        <Textarea
          label="Domains"
          rows={3}
          placeholder={'shop.com\n*.shop.com'}
          hint="One per line. *.shop.com also covers shop.com and its subdomains. Leave empty to allow any website."
          error={errors.allowed_domains?.message}
          {...field('allowed_domains')}
        />
      </FormSection>

      <FormFooter result={result} isDirty={isDirty} pending={pending} submitLabel={widget ? 'Save changes' : 'Save widget'} />
    </form>
  )
}
