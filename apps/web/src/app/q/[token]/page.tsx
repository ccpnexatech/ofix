import type { OrderStatus, PublicQuoteResponse } from '@ofix/shared'
import { APP_NAME } from '@ofix/shared'
import type { Metadata } from 'next'
import type { Text } from '@/design/text'
import { readQuote } from '@/features/public-quote/api'
import { AnswerQuote } from '@/features/public-quote/components/answer-quote'
import { QuoteItems } from '@/shared/orders/quote-items'
import { TrailLine } from '@/shared/orders/trail-line'
import { readText } from '@/shared/text/server'
import { CARD } from '@/shared/ui/card'
import { Icon } from '@/shared/ui/icon'
import { LocalTime } from '@/shared/ui/local-time'
import { PublicFrame } from '@/shared/ui/public-frame'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await readText()
  return { title: t('quote.title') }
}

/** Where the device is on the trail, according to the answer of the customer. */
const STEP: Partial<Record<PublicQuoteResponse['quote']['status'], OrderStatus>> = {
  SENT: 'QUOTE_SENT',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
}

export default async function PublicQuotePage({ params }: PageProps<'/q/[token]'>) {
  const { token } = await params
  const [result, text] = await Promise.all([readQuote(token), readText()])
  const { t } = text

  if (!result.ok) {
    const gone = result.code === 'QUOTE_EXPIRED' || result.code === 'QUOTE_SUPERSEDED'
    return (
      <PublicFrame name={APP_NAME}>
        <div className="py-10">
          <Icon name={gone ? 'clock' : 'alert'} className="size-10 text-muted" />
          <h1 className="mt-5 font-semibold text-2xl">
            {t(gone ? 'public.gone' : 'public.missing')}
          </h1>
          <p className="mt-3 text-muted">{result.message}</p>
        </div>
      </PublicFrame>
    )
  }

  return <Quote token={token} data={result.data} text={text} />
}

function Quote({ token, data, text }: { token: string; data: PublicQuoteResponse; text: Text }) {
  const { t, exact } = text
  const { company, order, quote } = data
  const { phone } = company.branch
  const waiting = quote.status === 'SENT'
  const state = waiting ? 'waiting' : quote.status === 'APPROVED' ? 'approved' : 'rejected'

  return (
    <PublicFrame name={company.name}>
      <section className="rounded-card bg-hero p-6 text-on-hero sm:p-8">
        <h1 className="font-semibold text-2xl">{t(`public.${state}`)}</h1>
        <p className="mt-2 mb-7 text-lg">{t(`public.${state}Hint`, { device: order.equipment })}</p>
        <TrailLine status={STEP[quote.status] ?? 'QUOTE_SENT'} text={text} />
      </section>

      <section aria-labelledby="found" className={`mt-6 ${CARD}`}>
        <h2 id="found" className="font-semibold text-lg">
          {t('public.found')}
        </h2>
        <p className="mt-1 text-muted text-sm">{order.equipment}</p>
        <dl className="mt-5 space-y-5">
          <div>
            <dt className="text-muted text-sm">{t('public.youSaid')}</dt>
            <dd className="mt-1">{order.reportedIssue}</dd>
          </div>
          {order.diagnosis ? (
            <div>
              <dt className="text-muted text-sm">{t('public.weFound')}</dt>
              <dd className="mt-1 whitespace-pre-line">{order.diagnosis}</dd>
            </div>
          ) : null}
        </dl>
      </section>

      <section aria-labelledby="price" className={`mt-6 ${CARD}`}>
        <h2 id="price" className="font-semibold text-lg">
          {t('public.price', { total: exact(quote.totalCents, 'money') })}
        </h2>
        <div className="mt-5">
          <QuoteItems items={quote.items} total={quote.totalCents} />
        </div>
        {waiting && quote.tokenExpiresAt ? (
          <p className="mt-5 text-muted text-sm">
            {t('quote.validUntil')} <LocalTime value={quote.tokenExpiresAt} part="date" />.
          </p>
        ) : null}
        {quote.rejectionReason ? (
          <p className="mt-5">{t('public.yourReason', { reason: quote.rejectionReason })}</p>
        ) : null}
      </section>

      <p className="mt-6 max-w-none text-muted text-sm">
        {company.branch.name}, {company.branch.city} {company.branch.state}.{' '}
        {t('public.code', { code: order.code })}
      </p>
      {phone ? (
        <a
          href={`tel:${phone.replaceAll(/[^\d+]/g, '')}`}
          className="mt-1 inline-flex min-h-11 items-center gap-2 font-semibold text-action"
        >
          <Icon name="phone" />
          {t('public.call', { phone })}
        </a>
      ) : null}
      {waiting ? <AnswerQuote token={token} total={quote.totalCents} /> : <div className="h-10" />}
    </PublicFrame>
  )
}
