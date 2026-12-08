'use client'

import { useState, useTransition } from 'react'
import { setAppointmentStatus } from '@/app/(dashboard)/dashboard/appointments/actions'
import { APPOINTMENT_STATUS_LABELS, APPOINTMENT_STATUS_VALUES } from '@/constants'
import { cn } from '@/lib/utils'

type Props = {
  appointmentId: string
  status: string
  customerName: string
}

/** Changes an appointment's status as soon as a new one is picked. */
export default function AppointmentStatusSelect({ appointmentId, status, customerName }: Props) {
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()

  return (
    <div>
      <select
        aria-label={`Status of ${customerName}'s appointment`}
        defaultValue={status}
        disabled={pending}
        onChange={(event) => {
          const next = event.target.value
          setError(undefined)
          startTransition(async () => {
            const result = await setAppointmentStatus(appointmentId, next)
            if (result.error) setError(result.error)
          })
        }}
        className={cn('input-field w-auto py-1.5 text-[12px]', pending && 'opacity-60')}
      >
        {APPOINTMENT_STATUS_VALUES.map((value) => (
          <option key={value} value={value}>
            {APPOINTMENT_STATUS_LABELS[value]}
          </option>
        ))}
      </select>
      {error && <p className="error-text">{error}</p>}
    </div>
  )
}
