import { describe, expect, it } from 'vitest'
import { ERRORS, errorSentence } from './errors.js'
import { LOCALES, pickLocaleFromHeader } from './language.js'

describe('error sentences', () => {
  it.each(Object.entries(ERRORS))('%s is written in the three languages', (_code, { text }) => {
    for (const locale of LOCALES) expect(text[locale]).toMatch(/\S.*\.$/)
    expect(new Set(LOCALES.map((locale) => text[locale])).size).toBe(LOCALES.length)
  })

  it('fills in the values', () => {
    expect(errorSentence('WARRANTY_EXPIRED', 'en', { date: '01/02/2026' })).toBe(
      'The warranty ended on 01/02/2026.',
    )
  })

  it('never shows an unknown code to the person', () => {
    expect(errorSentence('P2002', 'pt-BR')).toBe('Algo deu errado. Tente de novo.')
  })
})

it.each([
  ['fr, en;q=0.8, es;q=0.9', 'es'],
  ['en-GB', 'en'],
  ['de', 'pt-BR'],
  [undefined, 'pt-BR'],
])('picks the language from %s', (header, locale) => {
  expect(pickLocaleFromHeader(header)).toBe(locale)
})
