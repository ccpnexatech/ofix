import 'server-only'
import { cache } from 'react'
import { createText, type Locale, type Messages } from '@/design/text'
import { readPreferences } from '../preferences/read'

/** Only the language in use is loaded and sent to the browser. */
export const messagesFor = cache(async (locale: Locale): Promise<Messages> => {
  const file: { default: Messages } = await import(`@/design/locales/${locale}.json`)
  return file.default
})

/** For server components. Client components use useText. */
export async function readText() {
  const { locale } = await readPreferences()
  return createText(locale, await messagesFor(locale))
}
