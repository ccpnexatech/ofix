'use client'

import { useCallback, useState, useTransition } from 'react'
import { useText } from '../text/text-provider'

/** What a server action answers. The sentence already comes in the language of the person. */
export type Answer<Data = null> =
  { ok: true; data: Data } | { ok: false; message: string; fields: Record<string, string[]> }

interface Problem {
  message: string
  fields: Record<string, string[]>
}

/** Sends something to the server: busy while it goes, and the problem stays until the next try. */
export function useSend() {
  const { t } = useText()
  const [busy, start] = useTransition()
  const [problem, setProblem] = useState<Problem | null>(null)

  const send = useCallback(
    <Data>(work: () => Promise<Answer<Data>>, done?: (data: Data) => void) => {
      start(async () => {
        const offline = { ok: false, message: t('page.offline'), fields: {} } as const
        const answer = await work().catch(() => offline)
        start(() => {
          setProblem(answer.ok ? null : answer)
          if (answer.ok) done?.(answer.data)
        })
      })
    },
    [t],
  )

  return { busy, problem, send, forget: () => setProblem(null) }
}
