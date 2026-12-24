import { expect, it } from 'vitest'
import { endOfDay, toDateInput } from './dates'

it('promises until the end of the day, and shows the same day again', () => {
  const promised = endOfDay('2026-12-31')
  expect([promised.getHours(), promised.getMinutes()]).toEqual([23, 59])
  expect(toDateInput(promised.toISOString())).toBe('2026-12-31')
})
