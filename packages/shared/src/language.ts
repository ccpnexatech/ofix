export const LOCALES = ['pt-BR', 'en', 'es'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'pt-BR'

/** Chooses by the Accept-Language header, in the order of its weights: "fr, en;q=0.8" gives "en". */
export function pickLocaleFromHeader(header = ''): Locale {
  const wanted = header
    .split(',')
    .map((part) => {
      const [tag = '', weight] = part.trim().split(';q=')
      return { language: tag.slice(0, 2).toLowerCase(), weight: Number(weight ?? 1) }
    })
    .sort((one, other) => other.weight - one.weight)
  for (const { language } of wanted) {
    const found = LOCALES.find((locale) => language !== '' && locale.startsWith(language))
    if (found) return found
  }
  return DEFAULT_LOCALE
}
