'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'
import Alert from '@/components/ui/Alert'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import type { ActionResult } from '@/types'

type DeleteButtonProps = {
  /** What is being deleted, such as "service". */
  itemType: string
  itemName: string
  onDelete: () => Promise<ActionResult>
  /** Show only a trash icon, for compact lists. */
  iconOnly?: boolean
}

/**
 * Delete button that asks for confirmation first. If the action returns `redirectTo` (deleting the
 * item whose page this is), it navigates there, replacing the deleted page in history.
 */
export default function DeleteButton({ itemType, itemName, onDelete, iconOnly = false }: DeleteButtonProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()

  const close = () => {
    setOpen(false)
    setError(undefined)
  }

  const confirm = () =>
    startTransition(async () => {
      const result = await onDelete()
      if (result.error) return setError(result.error)
      if (!result.redirectTo) return close()
      const target = result.redirectTo
      startTransition(() => {
        router.replace(target)
        // Drop cached pages that still show the deleted item.
        router.refresh()
      })
    })

  return (
    <>
      <Button
        variant="secondary"
        onClick={() => setOpen(true)}
        aria-label={iconOnly ? `Delete ${itemName}` : undefined}
        className={iconOnly ? 'px-2.5' : undefined}
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden />
        {!iconOnly && 'Delete'}
      </Button>
      <Modal open={open} onClose={close} title={`Delete this ${itemType}?`}>
        <p className="text-[13px] text-slate-300">“{itemName}” will be deleted permanently.</p>
        {error && <Alert className="mt-4">{error}</Alert>}
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button variant="danger" loading={pending} onClick={confirm}>
            Delete
          </Button>
        </div>
      </Modal>
    </>
  )
}
