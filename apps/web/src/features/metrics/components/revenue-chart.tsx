import type { RevenueByMonth } from '@ofix/shared'
import type { Text } from '@/design/text'
import { CARD } from '@/shared/ui/card'
import { bestMonthHeadline, monthName } from '../model'

/** Six columns with the value over each one: no axis to decode and nothing hidden behind the mouse. */
export function RevenueChart({ months, text }: { months: RevenueByMonth; text: Text }) {
  const top = Math.max(...months.map(({ revenueCents }) => revenueCents), 1)
  return (
    <figure data-tour="revenue" className={`flex flex-col ${CARD}`}>
      <figcaption>
        <h2 className="font-semibold text-lg">{bestMonthHeadline(months, text)}</h2>
        <p className="mt-1 text-muted">{text.t('revenue.subject')}</p>
      </figcaption>
      <ol className="mt-8 grid flex-1 auto-cols-fr grid-flow-col gap-2 sm:gap-4">
        {months.map(({ month, revenueCents }, index) => (
          <li
            key={month}
            className="flex min-h-56 min-w-0 flex-col justify-end text-center text-sm"
          >
            <span className="whitespace-nowrap text-xs tabular-nums sm:text-sm">
              {text.compact(revenueCents)}
            </span>
            <span
              aria-hidden="true"
              style={{ height: `${Math.max(1, (revenueCents / top) * 78)}%` }}
              className={`mt-2 w-full rounded-control ${revenueCents === top ? 'bg-action' : 'bg-quiet'}`}
            />
            <span className="mt-3 text-muted">
              {monthName(month, text, 'short')}
              {index === months.length - 1 ? (
                <span className="sr-only"> {text.t('revenue.soFar')}</span>
              ) : null}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-muted text-sm">{text.t('revenue.soFarHint')}</p>
    </figure>
  )
}
