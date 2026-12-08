'use client'

import { useState } from 'react'
import { ClipboardList, Pencil, Plus } from 'lucide-react'
import { removeService } from '@/app/(dashboard)/dashboard/services/actions'
import DeleteButton from '@/components/dashboard/DeleteButton'
import ServiceForm from '@/components/dashboard/ServiceForm'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import Modal from '@/components/ui/Modal'
import { formatDuration, formatPrice } from '@/lib/utils'
import type { Service } from '@/types'

/** The service list, with add, edit and delete. */
export default function ServicesManager({ services }: { services: Service[] }) {
  const [editing, setEditing] = useState<Service | 'new' | null>(null)

  const addButton = (
    <Button onClick={() => setEditing('new')}>
      <Plus className="h-4 w-4" aria-hidden />
      Add service
    </Button>
  )

  return (
    <>
      {services.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No services yet"
          description="Add what you offer, so your agent can describe it and book it."
          action={addButton}
        />
      ) : (
        <>
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-[13px] text-slate-400">
              {services.length} {services.length === 1 ? 'service' : 'services'}
            </p>
            {addButton}
          </div>
          <ul className="space-y-3">
            {services.map((service) => (
              <li key={service.id} className="card-raised flex items-start justify-between gap-4 p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[14px] font-medium">{service.name}</h3>
                    {!service.is_active && <Badge>Switched off</Badge>}
                  </div>
                  {service.description && <p className="mt-1 text-[13px] text-slate-400">{service.description}</p>}
                  <p className="mt-1.5 text-[12px] text-slate-500">
                    {formatDuration(service.duration_minutes)} · {formatPrice(service.price)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => setEditing(service)}
                    aria-label={`Edit ${service.name}`}
                    className="px-2.5"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden />
                  </Button>
                  <DeleteButton
                    itemType="service"
                    itemName={service.name}
                    onDelete={() => removeService(service.id)}
                    iconOnly
                  />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === 'new' ? 'Add a service' : 'Edit service'}
      >
        {editing !== null && (
          <ServiceForm service={editing === 'new' ? null : editing} onDone={() => setEditing(null)} />
        )}
      </Modal>
    </>
  )
}
