'use client'

import { type FormEvent, useState } from 'react'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { TextArea } from '@/shared/ui/field'

const SHORTEST = 5

export function IssueStep({
  value,
  onWritten,
}: {
  value: string
  onWritten: (issue: string) => void
}) {
  const { t } = useText()
  const [issue, setIssue] = useState(value)
  const [tried, setTried] = useState(false)
  const short = issue.trim().length < SHORTEST

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (short) return setTried(true)
    onWritten(issue.trim())
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <h2 className="font-semibold text-xl">{t('wizard.issue')}</h2>
      <TextArea
        label={t('order.issue')}
        hint={t('wizard.issueHint')}
        name="reportedIssue"
        autoFocus
        value={issue}
        onChange={(event) => setIssue(event.target.value)}
        error={tried && short ? t('field.issue') : undefined}
      />
      <Button type="submit">{t('action.next')}</Button>
    </form>
  )
}
