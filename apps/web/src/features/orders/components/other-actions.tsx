'use client'

import type { OrderAction } from '@ofix/shared'
import { type FormEvent, useState } from 'react'
import { useSend } from '@/shared/actions/use-send'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { Dialog } from '@/shared/ui/dialog'
import { TextArea } from '@/shared/ui/field'
import { ProblemNotice } from '@/shared/ui/notice'
import { useToast } from '@/shared/ui/toast'
import { moveOrder } from '../actions'
import { REASON_LENGTH } from '../model/next-step'

/** Rare or final actions. Each one opens a short dialog, because none of them can be undone. */
export function OtherActions({ orderId, actions }: { orderId: string; actions: OrderAction[] }) {
  const { t } = useText()
  const [open, setOpen] = useState<OrderAction | null>(null)
  if (actions.length === 0) return null
  return (
    <section aria-labelledby="other-actions" data-tour="other-actions">
      <h2 id="other-actions" className="font-semibold text-lg">
        {t('order.others')}
      </h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {actions.map((action) => (
          <Button
            key={action}
            look={action === 'CANCEL' ? 'danger' : 'quiet'}
            data-action={action}
            onClick={() => setOpen(action)}
          >
            {t(`action.${action}`)}
          </Button>
        ))}
      </div>
      {open ? (
        <ConfirmDialog orderId={orderId} action={open} onClose={() => setOpen(null)} />
      ) : null}
    </section>
  )
}

interface ConfirmProps {
  orderId: string
  action: OrderAction
  onClose: () => void
}

function ConfirmDialog({ orderId, action, onClose }: ConfirmProps) {
  const { t } = useText()
  const notify = useToast()
  const { busy, problem, send } = useSend()
  const [reason, setReason] = useState('')
  const [tried, setTried] = useState(false)
  const smallest = REASON_LENGTH[action] ?? 0
  const short = reason.trim().length < smallest

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (short) return setTried(true)
    send(
      () => moveOrder(orderId, action, reason.trim() || undefined),
      () => {
        notify(t(`moved.${action}`))
        onClose()
      },
    )
  }

  return (
    <Dialog
      title={t(`confirm.${action as 'CANCEL' | 'APPROVE_QUOTE' | 'REJECT_QUOTE'}`)}
      hint={t(`confirm.${action as 'CANCEL' | 'APPROVE_QUOTE' | 'REJECT_QUOTE'}.hint`)}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {smallest > 0 ? (
          <TextArea
            label={t('confirm.reason')}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            error={tried && short ? t('confirm.short', { n: smallest }) : undefined}
          />
        ) : null}
        {problem ? <ProblemNotice>{problem.message}</ProblemNotice> : null}
        <Button
          type="submit"
          busy={busy}
          look={action === 'CANCEL' ? 'danger' : 'action'}
          className="w-full"
        >
          {t(`action.${action}`)}
        </Button>
      </form>
    </Dialog>
  )
}
