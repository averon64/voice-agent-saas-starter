'use client'

import { useState } from 'react'
import { MessageCircleQuestion, Pencil, Plus } from 'lucide-react'
import { removeFaq } from '@/app/(dashboard)/dashboard/faqs/actions'
import DeleteButton from '@/components/dashboard/DeleteButton'
import FaqForm from '@/components/dashboard/FaqForm'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import Modal from '@/components/ui/Modal'
import type { Faq } from '@/types'

/** The FAQ list, with add, edit and delete. */
export default function FaqsManager({ faqs }: { faqs: Faq[] }) {
  const [editing, setEditing] = useState<Faq | 'new' | null>(null)

  const addButton = (
    <Button onClick={() => setEditing('new')}>
      <Plus className="h-4 w-4" aria-hidden />
      Add FAQ
    </Button>
  )

  return (
    <>
      {faqs.length === 0 ? (
        <EmptyState
          icon={MessageCircleQuestion}
          title="No FAQs yet"
          description="Add the questions callers ask most, with the answers you want your agent to give."
          action={addButton}
        />
      ) : (
        <>
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-[13px] text-slate-400">
              {faqs.length} {faqs.length === 1 ? 'question' : 'questions'}
            </p>
            {addButton}
          </div>
          <ul className="space-y-3">
            {faqs.map((faq) => (
              <li key={faq.id} className="card-raised flex items-start justify-between gap-4 p-4">
                <div className="min-w-0">
                  <h3 className="text-[14px] font-medium">{faq.question}</h3>
                  <p className="mt-1 line-clamp-3 whitespace-pre-line text-[13px] text-slate-400">{faq.answer}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => setEditing(faq)}
                    aria-label={`Edit: ${faq.question}`}
                    className="px-2.5"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden />
                  </Button>
                  <DeleteButton itemType="FAQ" itemName={faq.question} onDelete={() => removeFaq(faq.id)} iconOnly />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === 'new' ? 'Add an FAQ' : 'Edit FAQ'}>
        {editing !== null && <FaqForm faq={editing === 'new' ? null : editing} onDone={() => setEditing(null)} />}
      </Modal>
    </>
  )
}
