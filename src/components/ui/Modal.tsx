'use client'

import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

type ModalProps = {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}

/**
 * Dialog on the native <dialog> element: keeps focus inside, closes on Escape or a click outside.
 * Focus starts on the first field or button in `children`.
 */
export default function Modal({ open, onClose, title, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const pressedOutside = useRef(false)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      // Close on a click on the backdrop, but not when a text selection drag ends there.
      onMouseDown={(event) => {
        pressedOutside.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (pressedOutside.current && event.target === event.currentTarget) onClose()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-white/10 bg-[#111c1f] p-0 text-slate-100 shadow-elevated backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      {open && (
        <div className="relative p-6">
          <h2 id={titleId} className="mb-5 pr-8 text-[15px] font-semibold">
            {title}
          </h2>
          {children}
          {/* Last in the DOM so the dialog focuses the content first; positioned top right. */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 rounded-md p-1 text-slate-400 hover:bg-white/5 hover:text-slate-200"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      )}
    </dialog>
  )
}
