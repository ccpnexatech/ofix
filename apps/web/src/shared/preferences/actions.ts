'use server'

import { cookies } from 'next/headers'
import { isLocale } from '@/design/text'
import { isMode, isTheme } from './options'

const ONE_YEAR = 31_536_000
const ACCEPTED = { locale: isLocale, theme: isTheme, mode: isMode }

/** Saves only known names with known values. Anything else is ignored. */
export async function savePreference(form: FormData): Promise<void> {
  const store = await cookies()
  for (const [name, accepts] of Object.entries(ACCEPTED)) {
    const value = form.get(name)
    if (typeof value !== 'string' || !accepts(value)) continue
    store.set(name, value, { maxAge: ONE_YEAR, sameSite: 'lax', httpOnly: true })
  }
}
