import { errorSentence } from '@ofix/shared'
import { expect, it } from 'vitest'
import english from '@/design/locales/en.json'
import spanish from '@/design/locales/es.json'
import portuguese from '@/design/locales/pt-BR.json'
import { createText, pickLocale } from '@/design/text'

const normal = (text: string) => text.replaceAll(/\s/g, ' ')

it.each([
  ['en', english],
  ['es', spanish],
])('has every sentence in %s', (_locale, messages) => {
  expect(Object.keys(messages)).toEqual(Object.keys(portuguese))
  // The same blanks to fill in, or a name would disappear in one language.
  const blanks = (text: string) => text.match(/\{\w+\}/g)?.toSorted() ?? []
  const pairs = Object.entries<string>(messages)
  const source: Record<string, string> = portuguese
  for (const [key, text] of pairs) expect(blanks(text), key).toEqual(blanks(source[key] ?? ''))
})

it('formats money from cents, and shortens only large values', () => {
  const { short, exact } = createText('pt-BR', portuguese)
  expect(normal(short(4_820_000, 'money'))).toBe('R$ 48,2 mil')
  expect(normal(short(15_680, 'money'))).toBe('R$ 156,80')
  expect(normal(short(500_000, 'money'))).toBe('R$ 5.000')
  expect(normal(exact(4_820_050, 'money'))).toBe('R$ 48.200,50')
})

it('chooses the plural and never shows an unknown code', () => {
  const { t, error } = createText('en', english)
  expect(t('orders.count', { n: 1 })).toBe('1 order')
  expect(t('orders.count', { n: 3 })).toBe('3 orders')
  expect(error('SOMETHING_NEW')).toBe(errorSentence('UNKNOWN', 'en'))
})

it.each([
  [['pt-PT', 'en'], 'pt-BR'],
  [['fr', 'en-GB;q=0.8'], 'en'],
  [['ja'], 'pt-BR'],
])('picks a language for %j', (wanted, expected) => {
  expect(pickLocale(wanted)).toBe(expected)
})
