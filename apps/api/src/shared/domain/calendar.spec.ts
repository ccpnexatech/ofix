import { expect, it } from 'vitest'
import { Calendar } from './calendar.js'

const fortaleza = new Calendar('America/Fortaleza')

it('keeps a late delivery in the month of the shop', () => {
  const lastNight = new Date('2026-07-01T01:00:00Z') // 22:00 on June 30 in Fortaleza
  expect(fortaleza.monthOf(lastNight)).toBe('2026-06')
  expect(fortaleza.startOfMonth(lastNight).toISOString()).toBe('2026-06-01T03:00:00.000Z')
})

it('goes back across the year', () => {
  const january = new Date('2026-01-15T12:00:00Z')
  expect(fortaleza.startOfMonth(january, 2).toISOString()).toBe('2025-11-01T03:00:00.000Z')
  expect(fortaleza.yearOf(new Date('2026-01-01T02:59:00Z'))).toBe(2025)
})
