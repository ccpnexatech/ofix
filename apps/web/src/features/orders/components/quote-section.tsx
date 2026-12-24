'use client'

import type { OrderDetailView, QuoteView } from '@ofix/shared'
import { useSend } from '@/shared/actions/use-send'
import { QuoteItems } from '@/shared/orders/quote-items'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { CARD } from '@/shared/ui/card'
import { LocalTime } from '@/shared/ui/local-time'
import { ProblemNotice } from '@/shared/ui/notice'
import { Status, type Tone } from '@/shared/ui/status'
import { startQuote } from '../actions'
import { QuoteEditor } from './quote-editor'

const TONES: Record<QuoteView['status'], Tone> = {
  DRAFT: 'quiet',
  SENT: 'waiting',
  APPROVED: 'good',
  REJECTED: 'bad',
  EXPIRED: 'bad',
}

interface Props {
  order: OrderDetailView
  canWrite: boolean
  /** The diagnosis comes first: without it the quote cannot be sent (RN-03). */
  ready: boolean
}

export function QuoteSection({ order, canWrite, ready }: Props) {
  const { t } = useText()
  const [current, ...older] = order.quotes
  const editing = canWrite && current?.status === 'DRAFT'
  const closed = !current || current.status === 'REJECTED' || current.status === 'EXPIRED'

  return (
    <section
      id="quote"
      data-tour="quote"
      aria-labelledby="quote-title"
      className={`scroll-mt-6 ${CARD}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="quote-title" className="font-semibold text-lg">
          {t('quote.title')}
        </h2>
        {current ? (
          <Status tone={TONES[current.status]}>{t(`quoteStatus.${current.status}`)}</Status>
        ) : null}
      </div>
      {current ? (
        <Situation quote={current} />
      ) : (
        <p className="mt-2 text-muted">{t('quote.none')}</p>
      )}
      {current && !editing ? (
        <div className="mt-6">
          <QuoteItems items={current.items} total={current.totalCents} />
        </div>
      ) : null}
      {editing ? <QuoteEditor key={current.id} quote={current} ready={ready} /> : null}
      {canWrite && closed ? <NewVersion orderId={order.id} first={!current} /> : null}
      {older.length > 0 ? <Older quotes={older} /> : null}
    </section>
  )
}

function Situation({ quote }: { quote: QuoteView }) {
  const { t } = useText()
  if (quote.status === 'SENT' && quote.tokenExpiresAt) {
    return (
      <p className="mt-2 text-muted">
        {t('quote.validUntil')} <LocalTime value={quote.tokenExpiresAt} part="date" />.
      </p>
    )
  }
  if (quote.status === 'REJECTED' && quote.rejectionReason) {
    return <p className="mt-2">{t('quote.reason', { reason: quote.rejectionReason })}</p>
  }
  return quote.status === 'EXPIRED' ? <p className="mt-2 text-muted">{t('quote.expired')}</p> : null
}

function NewVersion({ orderId, first }: { orderId: string; first: boolean }) {
  const { t } = useText()
  const { busy, problem, send } = useSend()
  return (
    <div className="mt-6 space-y-4">
      <Button
        look={first ? 'action' : 'quiet'}
        icon="plus"
        busy={busy}
        onClick={() => send(() => startQuote(orderId))}
      >
        {t(first ? 'quote.start' : 'quote.again')}
      </Button>
      {problem ? <ProblemNotice>{problem.message}</ProblemNotice> : null}
    </div>
  )
}

function Older({ quotes }: { quotes: QuoteView[] }) {
  const { t, exact } = useText()
  return (
    <details className="mt-6 border-line border-t pt-2">
      <summary className="min-h-11 w-fit cursor-pointer content-center rounded-control text-muted hover:text-ink">
        {t('quote.older', { n: quotes.length })}
      </summary>
      <ul className="mt-2 space-y-3">
        {quotes.map((quote) => (
          <li key={quote.id} className="flex flex-wrap items-center justify-between gap-2">
            <span>
              {t('quote.version', { version: quote.version })}
              {quote.rejectionReason ? (
                <span className="text-muted">: {quote.rejectionReason}</span>
              ) : null}
            </span>
            <span className="flex items-center gap-3">
              <span className="tabular-nums">{exact(quote.totalCents, 'money')}</span>
              <Status tone={TONES[quote.status]}>{t(`quoteStatus.${quote.status}`)}</Status>
            </span>
          </li>
        ))}
      </ul>
    </details>
  )
}
