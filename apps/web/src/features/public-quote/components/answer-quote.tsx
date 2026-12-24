'use client'

import { publicRejectBodySchema } from '@ofix/shared'
import { useState } from 'react'
import { useForm } from '@/shared/actions/use-form'
import { useSend } from '@/shared/actions/use-send'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { Dialog } from '@/shared/ui/dialog'
import { TextArea } from '@/shared/ui/field'
import { ProblemNotice } from '@/shared/ui/notice'
import { approveQuote, rejectQuote } from '../actions'

type Asking = 'approve' | 'reject' | null

/** Two answers, always in reach of the thumb. Each one is confirmed, because it cannot be undone. */
export function AnswerQuote({ token, total }: { token: string; total: number }) {
  const { t, exact } = useText()
  const [asking, setAsking] = useState<Asking>(null)
  const close = () => setAsking(null)

  return (
    <div className="sticky bottom-0 z-10 -mx-5 mt-8 border-line border-t bg-page px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:mx-0 sm:px-0">
      <div className="flex gap-2">
        <Button look="quiet" onClick={() => setAsking('reject')} className="flex-1">
          {t('public.reject')}
        </Button>
        <Button
          look="accent"
          icon="check"
          onClick={() => setAsking('approve')}
          className="flex-[1.618]"
        >
          {t('public.approve')}
        </Button>
      </div>
      {asking === 'approve' ? (
        <Approve token={token} total={exact(total, 'money')} onClose={close} />
      ) : null}
      {asking === 'reject' ? <Reject token={token} onClose={close} /> : null}
    </div>
  )
}

function Approve({ token, total, onClose }: { token: string; total: string; onClose: () => void }) {
  const { t } = useText()
  const { busy, problem, send } = useSend()
  return (
    <Dialog title={t('public.confirm', { total })} hint={t('public.confirmHint')} onClose={onClose}>
      {problem ? (
        <div className="mb-5">
          <ProblemNotice>{problem.message}</ProblemNotice>
        </div>
      ) : null}
      <Button
        look="accent"
        icon="check"
        busy={busy}
        onClick={() => send(() => approveQuote(token), onClose)}
      >
        {t('public.approveNow')}
      </Button>
    </Dialog>
  )
}

function Reject({ token, onClose }: { token: string; onClose: () => void }) {
  const { t } = useText()
  const { form, busy, onSubmit, errorOf, general } = useForm({
    schema: publicRejectBodySchema,
    submit: ({ reason }) => rejectQuote(token, reason),
    done: onClose,
  })
  return (
    <Dialog title={t('public.why')} hint={t('public.whyHint')} onClose={onClose}>
      <form ref={form} onSubmit={onSubmit} noValidate className="space-y-5">
        <TextArea label={t('public.reason')} name="reason" error={errorOf('reason')} />
        {general ? <ProblemNotice>{general}</ProblemNotice> : null}
        <Button type="submit" busy={busy} className="w-full">
          {t('public.rejectNow')}
        </Button>
      </form>
    </Dialog>
  )
}
