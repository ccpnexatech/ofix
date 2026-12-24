import type { DashboardSummary, RevenueByMonth } from '@ofix/shared'
import type { Text, Unit } from '@/design/text'

export const PERIOD_DAYS = 30
const DAY_MS = 86_400_000

/** The last 30 days and the 30 before them: two periods of the same size can be compared. */
export function periodsOf(now: Date) {
  const start = new Date(now.getTime() - PERIOD_DAYS * DAY_MS)
  const before = new Date(start.getTime() - PERIOD_DAYS * DAY_MS)
  return {
    current: { from: start.toISOString(), to: now.toISOString() },
    previous: { from: before.toISOString(), to: start.toISOString() },
  }
}

export interface Kpi {
  id: 'revenue' | 'delivered' | 'approval' | 'time'
  unit: Unit
  /** Null when nothing happened in the period. It is never shown as zero. */
  current: number | null
  previous: number | null
  /** For measures where a drop is good, such as the days of a repair. */
  lowerIsBetter?: boolean
}

const percent = (rate: number | null) => (rate === null ? null : Math.round(rate * 100))
const days = (hours: number | null) => (hours === null ? null : Math.round(hours / 2.4) / 10)

export function kpisOf(now: DashboardSummary, before: DashboardSummary): Kpi[] {
  return [
    { id: 'revenue', unit: 'money', current: now.revenueCents, previous: before.revenueCents },
    {
      id: 'delivered',
      unit: 'count',
      current: now.deliveredCount,
      previous: before.deliveredCount,
    },
    {
      id: 'approval',
      unit: 'percent',
      current: percent(now.quoteApprovalRate),
      previous: percent(before.quoteApprovalRate),
    },
    {
      id: 'time',
      unit: 'days',
      current: days(now.avgRepairTimeHours),
      previous: days(before.avgRepairTimeHours),
      lowerIsBetter: true,
    },
  ]
}

export type Direction = 'better' | 'worse' | 'same' | 'unknown'

/** Up is not always good: what matters is whether the shop improved. */
export function directionOf({ current, previous, lowerIsBetter }: Kpi): Direction {
  if (current === null || previous === null || previous === 0) return 'unknown'
  if (current === previous) return 'same'
  return current > previous !== Boolean(lowerIsBetter) ? 'better' : 'worse'
}

/** "12% a mais" for amounts. A percentage changes in points, because 5% of 60% confuses everyone. */
export function changeOf({ current, previous, unit }: Kpi, { t }: Text): string {
  if (current === null || previous === null || previous === 0) return t('metrics.noChange')
  if (current === previous) return t('metrics.same')
  const more = current > previous
  if (unit === 'percent') {
    return t(more ? 'metrics.morePoints' : 'metrics.lessPoints', {
      n: Math.abs(current - previous),
    })
  }
  const share = Math.round((Math.abs(current - previous) / previous) * 100)
  return t(more ? 'metrics.more' : 'metrics.less', { share })
}

/** "2026-06" is June everywhere, so it is written in UTC. */
export const monthName = (month: string, { date }: Text, width: 'short' | 'long' = 'long') =>
  date(`${month}-15T12:00:00Z`, { month: width, timeZone: 'UTC' }).replace('.', '')

/** The reading, not the axis: the best month and its value. */
export function bestMonthHeadline(months: RevenueByMonth, text: Text): string {
  const best = months.reduce<RevenueByMonth[number] | null>(
    (top, month) => (month.revenueCents > (top?.revenueCents ?? 0) ? month : top),
    null,
  )
  if (!best) return text.t('revenue.none')
  const headline = text.t('revenue.best', {
    month: monthName(best.month, text),
    value: text.short(best.revenueCents, 'money'),
  })
  // Months are lowercase in Portuguese and Spanish, except when they open the sentence.
  return headline.charAt(0).toLocaleUpperCase(text.locale) + headline.slice(1)
}
