'use client'

import { useState } from 'react'
import { useSend } from '@/shared/actions/use-send'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { CARD } from '@/shared/ui/card'
import { Icon } from '@/shared/ui/icon'
import { ProblemNotice } from '@/shared/ui/notice'
import { readInsights } from '../actions'

/** Asked for, never automatic: it costs money, and nobody reads what they did not ask for. */
export function InsightsCard({ branchId }: { branchId?: string | undefined }) {
  const { t } = useText()
  const { busy, problem, send } = useSend()
  const [insights, setInsights] = useState<string[]>([])

  return (
    <section data-tour="insights" aria-labelledby="insights" className={CARD}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="insights" className="font-semibold text-lg">
            {t('insights.title')}
          </h2>
          <p className="mt-1 text-muted">{t('insights.hint')}</p>
        </div>
        <Button
          look="quiet"
          icon="spark"
          busy={busy}
          onClick={() => send(() => readInsights(branchId), setInsights)}
        >
          {t(busy ? 'insights.busy' : insights.length ? 'insights.again' : 'insights.ask')}
        </Button>
      </div>
      <div aria-live="polite">
        {insights.length > 0 ? (
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {insights.map((insight) => (
              <li key={insight} className="flex gap-3">
                <Icon name="dot" className="mt-0.5 size-5 text-action" />
                {insight}
              </li>
            ))}
          </ul>
        ) : null}
        {problem ? (
          <div className="mt-6">
            <ProblemNotice>{problem.message}</ProblemNotice>
          </div>
        ) : null}
      </div>
    </section>
  )
}
