import { errorSentence } from '@ofix/shared'
import type messages from './locales/pt-BR.json'

export const LOCALES = ['pt-BR', 'en', 'es'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'pt-BR'
/** Each language in its own words, so whoever needs it can find it. */
export const LOCALE_NAMES: Record<Locale, string> = {
  'pt-BR': 'Português',
  en: 'English',
  es: 'Español',
}

export type Messages = Record<keyof typeof messages, string>
type Raw = keyof Messages
/** "attention.late.one" and "attention.late.other" are used as "attention.late", with the number in n. */
export type MessageKey = Raw extends infer Key
  ? Key extends `${infer Base}.one`
    ? Base
    : Key extends `${string}.other`
      ? never
      : Key
  : never

/** Money is always an integer, in cents. */
export type Unit = 'count' | 'money' | 'percent' | 'days'
type Values = Record<string, string | number>

export const isLocale = (value: unknown): value is Locale =>
  LOCALES.some((locale) => locale === value)

/** The first language of the person that we have: "pt-PT" becomes "pt-BR", "en-GB" becomes "en". */
export function pickLocale(wanted: readonly string[]): Locale {
  for (const tag of wanted) {
    const language = tag.slice(0, 2).toLowerCase()
    const found = LOCALES.find((locale) => locale.startsWith(language))
    if (found) return found
  }
  return DEFAULT_LOCALE
}

/** Everything a screen needs to write in one language: sentences, numbers and dates. */
export function createText(locale: Locale, messages: Messages, currency = 'BRL') {
  const all: Partial<Record<string, string>> = messages

  function t(key: MessageKey, values: Values = {}): string {
    const plural = values.n === 1 ? all[`${key}.one`] : all[`${key}.other`]
    const message = plural ?? all[key] ?? key
    return message.replaceAll(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ''))
  }

  /** Whether a sentence exists, for keys that come from outside. */
  t.has = (key: string) => all[key] !== undefined

  const number = (value: number, options?: Intl.NumberFormatOptions) =>
    new Intl.NumberFormat(locale, options).format(value)
  const money = { style: 'currency', currency, currencyDisplay: 'narrowSymbol' } as const
  const whole = { minimumFractionDigits: 0, maximumFractionDigits: 0 } as const
  const compact = {
    notation: 'compact',
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  } as const

  function plain(value: number, unit: Unit): string {
    if (unit === 'percent') return `${number(value)}%`
    return unit === 'days' ? t('unit.days', { n: value, value: number(value) }) : number(value)
  }

  return {
    locale,
    t,
    /** For cards and charts: R$ 48,2 mil. Below ten thousand nothing is hidden: R$ 156,80. */
    short(value: number, unit: Unit) {
      if (unit !== 'money') return plain(value, unit)
      if (Math.abs(value) >= 1_000_000) return number(value / 100, { ...money, ...compact })
      return number(value / 100, value % 100 === 0 ? { ...money, ...whole } : money)
    },
    /** For the columns of a chart, where there is no room: 48,2 mil. */
    compact: (cents: number) => number(cents / 100, compact),
    /** Every digit, for tables and details. */
    exact: (value: number, unit: Unit) =>
      unit === 'money' ? number(value / 100, money) : plain(value, unit),
    date: (value: Date | string, options?: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(locale, options).format(new Date(value)),
    /** Ana, Bia and Caio. Written here because phones do not have Intl.ListFormat. */
    list: (items: string[]) =>
      items.length < 2
        ? items.join('')
        : `${items.slice(0, -1).join(', ')} ${all['list.and']} ${items.at(-1)}`,
    /** The API answers with a code. A code we do not know never reaches the person. */
    error: (code: string) => errorSentence(code, locale),
  }
}

export type Text = ReturnType<typeof createText>
