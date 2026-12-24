'use client'

import { type BranchSummary, PRIORITIES, type Priority } from '@ofix/shared'
import { useState } from 'react'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { Choices, Field } from '@/shared/ui/field'
import { ProblemNotice } from '@/shared/ui/notice'
import { toDateInput } from '../model/dates'

interface Props {
  branches: BranchSummary[]
  branchId: string | null
  busy: boolean
  problem: string | null
  onChosen: (choice: { branchId: string; priority: Priority; day: string }) => void
}

/** Everything here already has an answer, so whoever is in a hurry only presses the button. */
export function PromiseStep({ branches, branchId, busy, problem, onChosen }: Props) {
  const { t } = useText()
  const [branch, setBranch] = useState(branchId ?? branches[0]?.id ?? '')
  const [priority, setPriority] = useState<Priority>('NORMAL')
  const [day, setDay] = useState('')
  const [today] = useState(() => toDateInput(new Date()))

  return (
    <div className="space-y-6">
      <h2 className="font-semibold text-xl">{t('wizard.promise')}</h2>
      <Field
        label={t('order.promise')}
        optional={t('field.optional')}
        hint={t('wizard.promiseHint')}
        type="date"
        name="promisedAt"
        min={today}
        value={day}
        onChange={(event) => setDay(event.target.value)}
      />
      <Choices
        label={t('order.priorityLabel')}
        name="priority"
        value={priority}
        onChange={(value) => setPriority(value as Priority)}
        options={PRIORITIES.map((value) => ({ value, label: t(`priority.${value}`) }))}
      />
      {branchId === null && branches.length > 1 ? (
        <Choices
          label={t('order.branch')}
          name="branchId"
          value={branch}
          onChange={setBranch}
          options={branches.map(({ id, name }) => ({ value: id, label: name }))}
        />
      ) : null}
      {problem ? <ProblemNotice>{problem}</ProblemNotice> : null}
      <Button
        icon="check"
        busy={busy}
        onClick={() => onChosen({ branchId: branch, priority, day })}
      >
        {t('wizard.finish')}
      </Button>
    </div>
  )
}
