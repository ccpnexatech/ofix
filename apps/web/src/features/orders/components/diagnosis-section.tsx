'use client'

import type { OrderDetailView } from '@ofix/shared'
import { type FormEvent, useRef, useState } from 'react'
import { useSend } from '@/shared/actions/use-send'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { CARD } from '@/shared/ui/card'
import { TextArea } from '@/shared/ui/field'
import { ProblemNotice } from '@/shared/ui/notice'
import { useToast } from '@/shared/ui/toast'
import { saveDiagnosis } from '../actions'
import { hasDiagnosis } from '../model/next-step'

/** What the customer said and what the technician found, side by side in the same reading. */
export function DiagnosisSection({
  order,
  canWrite,
}: {
  order: OrderDetailView
  canWrite: boolean
}) {
  const { t } = useText()
  const written = hasDiagnosis(order)
  const [editing, setEditing] = useState(false)

  return (
    <section
      id="diagnosis"
      data-tour="diagnosis"
      aria-labelledby="diagnosis-title"
      className={`scroll-mt-6 ${CARD}`}
    >
      <h2 id="diagnosis-title" className="font-semibold text-lg">
        {t('order.problem')}
      </h2>
      <dl className="mt-5 space-y-5">
        <div>
          <dt className="text-muted text-sm">{t('order.issue')}</dt>
          <dd className="mt-1">{order.reportedIssue}</dd>
        </div>
        {written && !editing ? (
          <div>
            <dt className="text-muted text-sm">{t('order.diagnosis')}</dt>
            <dd className="mt-1 whitespace-pre-line">{order.technicalDiagnosis}</dd>
          </div>
        ) : null}
      </dl>
      {canWrite && (editing || !written) ? (
        <DiagnosisForm order={order} onSaved={() => setEditing(false)} />
      ) : null}
      {canWrite && written && !editing ? (
        <Button look="quiet" icon="edit" onClick={() => setEditing(true)} className="mt-5">
          {t('order.editDiagnosis')}
        </Button>
      ) : null}
      {!canWrite && !written ? <p className="mt-5 text-muted">{t('order.noDiagnosis')}</p> : null}
    </section>
  )
}

function DiagnosisForm({ order, onSaved }: { order: OrderDetailView; onSaved: () => void }) {
  const { t } = useText()
  const notify = useToast()
  const { busy, problem, send } = useSend()
  const [text, setText] = useState(order.technicalDiagnosis ?? '')
  const [tried, setTried] = useState(false)
  const area = useRef<HTMLFormElement>(null)
  const short = !hasDiagnosis({ technicalDiagnosis: text })

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (short) {
      setTried(true)
      area.current?.querySelector('textarea')?.focus()
      return
    }
    send(
      () => saveDiagnosis(order.id, text.trim()),
      () => {
        notify(t('order.diagnosisSaved'))
        onSaved()
      },
    )
  }

  return (
    <form ref={area} onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
      <TextArea
        label={t('order.diagnosis')}
        hint={t('order.diagnosisHint')}
        name="technicalDiagnosis"
        value={text}
        onChange={(event) => setText(event.target.value)}
        error={tried && short ? t('field.diagnosis') : undefined}
      />
      {problem ? <ProblemNotice>{problem.message}</ProblemNotice> : null}
      <Button type="submit" busy={busy}>
        {t('order.saveDiagnosis')}
      </Button>
    </form>
  )
}
