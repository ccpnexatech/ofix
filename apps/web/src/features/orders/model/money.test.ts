import { expect, it } from 'vitest'
import { readMoney, writeMoney } from './money'

it.each([
  ['1.234,56', 123_456],
  ['1,234.56', 123_456],
  ['80', 8_000],
  ['80,5', 8_050],
  ['1.200', 120_000],
  ['R$ 0,09', 9],
  ['abc', null],
  ['', null],
])('reads %s as %s cents', (typed, cents) => {
  expect(readMoney(typed)).toBe(cents)
})

it('writes in the language of the person, and reads it back', () => {
  for (const locale of ['pt-BR', 'en', 'es'])
    expect(readMoney(writeMoney(1_234_567, locale))).toBe(1_234_567)
})
