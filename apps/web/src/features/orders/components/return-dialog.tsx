'use client'

import type { OrderDetailView } from '@ofix/shared'
import { type FormEvent, useState } from 'react'
import { useSend } from '@/shared/actions/use-send'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { Dialog } from '@/shared/ui/dialog'
import { TextArea } from '@/shared/ui/field'
import { ProblemNotice } from '@/shared/ui/notice'
import { returnUnderWarranty } from '../actions'

interface Props {
  order: OrderDetailView
  onClose: () => void
  onReturned: (newOrderId: string) => void
}

/** RN-07: opens a new order linked to this one, with the labor already paid. */
export function ReturnDialog({ order, onClose, onReturned }: Props) {
  const { t } = useText()
  const { busy, problem, send } = useSend()
  const [issue, setIssue] = useState('')
  const [short, setShort] = useState(false)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const text = issue.trim()
    if (text.length < 5) return setShort(true)
    send(() => returnUnderWarranty(order.id, text), onReturned)
  }

  return (
    <Dialog title={t('return.title')} hint={t('return.hint')} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <TextArea
          label={t('order.issue')}
          value={issue}
          onChange={(event) => setIssue(event.target.value)}
          error={short && issue.trim().length < 5 ? t('field.issue') : undefined}
        />
        {problem ? <ProblemNotice>{problem.message}</ProblemNotice> : null}
        <Button type="submit" busy={busy} className="w-full">
          {t('return.submit')}
        </Button>
      </form>
    </Dialog>
  )
}
