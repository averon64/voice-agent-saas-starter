import type { Metadata } from 'next'
import { CalendarDays } from 'lucide-react'
import AppointmentStatusSelect from '@/components/dashboard/AppointmentStatusSelect'
import NoBusiness from '@/components/dashboard/NoBusiness'
import PageHeader from '@/components/dashboard/PageHeader'
import EmptyState from '@/components/ui/EmptyState'
import { getAccount } from '@/lib/session'
import { formatDateTime } from '@/lib/time'
import { listAppointments } from '@/services/appointments'

export const metadata: Metadata = { title: 'Appointments' }

type AppointmentRow = NonNullable<Awaited<ReturnType<typeof listAppointments>>['data']>[number]

export default async function AppointmentsPage() {
  const { supabase, business } = await getAccount()
  if (!business) return <NoBusiness />

  const { data: appointments, error } = await listAppointments(supabase, business.id)
  if (error) throw error

  // Appointments still count as upcoming for an hour after they start.
  const cutoff = Date.now() - 60 * 60 * 1000
  const upcoming = appointments.filter((a) => Date.parse(a.starts_at) >= cutoff)
  const past = appointments.filter((a) => Date.parse(a.starts_at) < cutoff).reverse().slice(0, 25)

  const list = (rows: AppointmentRow[]) => (
    <ul className="space-y-3">
      {rows.map((appointment) => (
        <li key={appointment.id} className="card-raised flex flex-wrap items-start justify-between gap-4 p-4">
          <div className="min-w-0">
            <h3 className="text-[14px] font-medium">{appointment.customer_name}</h3>
            <p className="mt-0.5 text-[12px] text-slate-400">
              {formatDateTime(appointment.starts_at, business.timezone)} ·{' '}
              {appointment.services?.name ?? 'No service chosen'}
            </p>
            {appointment.customer_phone && (
              <a href={`tel:${appointment.customer_phone}`} className="mt-0.5 block text-[12px] text-brand-400 hover:underline">
                {appointment.customer_phone}
              </a>
            )}
            {appointment.notes && <p className="mt-1.5 text-[13px] text-slate-400">{appointment.notes}</p>}
          </div>
          <AppointmentStatusSelect
            appointmentId={appointment.id}
            status={appointment.status}
            customerName={appointment.customer_name}
          />
        </li>
      ))}
    </ul>
  )

  return (
    <>
      <PageHeader
        title="Appointments"
        description={`Bookings made by your voice agents. Times are in ${business.timezone}. New bookings start as pending.`}
      />

      {appointments.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No appointments yet"
          description="When a caller books with your agent, the appointment shows up here for you to confirm."
        />
      ) : (
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-slate-400">Upcoming</h2>
            {upcoming.length > 0 ? list(upcoming) : <p className="text-[13px] text-slate-500">Nothing coming up.</p>}
          </section>
          {past.length > 0 && (
            <section>
              <h2 className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-slate-400">Past</h2>
              {list(past)}
            </section>
          )}
        </div>
      )}
    </>
  )
}
