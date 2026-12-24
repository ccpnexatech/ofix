import type { DashboardSummary } from '@ofix/shared'
import { describe, expect, it } from 'vitest'
import portuguese from '@/design/locales/pt-BR.json'
import { createText } from '@/design/text'
import { bestMonthHeadline, changeOf, directionOf, type Kpi, kpisOf, periodsOf } from './model'

const text = createText('pt-BR', portuguese)
const kpi = (current: number | null, previous: number | null, more: Partial<Kpi> = {}): Kpi => ({
  ...{ id: 'revenue', unit: 'money', current, previous },
  ...more,
})

it('compares two periods of the same size that touch each other', () => {
  const { current, previous } = periodsOf(new Date('2026-12-24T12:00:00Z'))
  expect(current.from).toBe('2026-11-24T12:00:00.000Z')
  expect(previous).toEqual({ from: '2026-10-25T12:00:00.000Z', to: current.from })
})

describe('the change', () => {
  it.each([
    [kpi(120, 100), 'better', '20% a mais'],
    [kpi(80, 100), 'worse', '20% a menos'],
    [kpi(4, 5, { unit: 'days', lowerIsBetter: true }), 'better', '20% a menos'],
    [kpi(70, 60, { unit: 'percent' }), 'better', '10 pontos a mais'],
    [kpi(100, 100), 'same', 'igual aos 30 dias anteriores'],
    [kpi(100, 0), 'unknown', 'sem comparação'],
    [kpi(null, 10), 'unknown', 'sem comparação'],
  ] as const)('reads %o', (value, direction, sentence) => {
    expect(directionOf(value)).toBe(direction)
    expect(changeOf(value, text)).toContain(sentence)
  })
})

it('keeps "nothing happened" apart from zero, and shows days instead of hours', () => {
  const empty: DashboardSummary = {
    ...{ openOrders: 0, overdueOrders: 0, revenueCents: 0, avgTicketCents: 0, deliveredCount: 0 },
    ...{ quoteApprovalRate: null, avgRepairTimeHours: null },
  }
  const [, , approval, time] = kpisOf({ ...empty, avgRepairTimeHours: 60 }, empty)
  expect(approval?.current).toBeNull()
  expect(time?.current).toBe(2.5)
})

it('names the best month, or says that there is none', () => {
  const month = (name: string, revenueCents: number) => ({
    month: name,
    revenueCents,
    deliveredCount: 1,
  })
  expect(bestMonthHeadline([month('2026-10', 500), month('2026-11', 90_000)], text)).toMatch(
    /^Novembro/,
  )
  expect(bestMonthHeadline([month('2026-10', 0)], text)).toBe(text.t('revenue.none'))
})
