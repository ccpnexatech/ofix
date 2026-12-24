import 'server-only'
import { cookies, headers } from 'next/headers'
import { cache } from 'react'
import type { Theme } from '@/design/palette'
import { isLocale, type Locale, pickLocale } from '@/design/text'
import { isMode, isTheme, type ModeChoice } from './options'

export interface Preferences {
  locale: Locale
  /** Null while the person has not chosen: the system's own color is used. */
  theme: Theme | null
  mode: ModeChoice
}

/** Read on the server, so the page is painted once, in the right language and colors. */
export const readPreferences = cache(async (): Promise<Preferences> => {
  const [saved, sent] = await Promise.all([cookies(), headers()])
  const locale = saved.get('locale')?.value
  const theme = saved.get('theme')?.value
  const mode = saved.get('mode')?.value
  const browser = (sent.get('accept-language') ?? '').split(',').map((part) => part.trim())
  return {
    locale: isLocale(locale) ? locale : pickLocale(browser),
    theme: isTheme(theme) ? theme : null,
    mode: isMode(mode) ? mode : 'system',
  }
})
