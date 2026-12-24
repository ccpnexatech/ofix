import '@fontsource-variable/inter'
import '@fontsource-variable/plus-jakarta-sans'
import { APP_NAME } from '@ofix/shared'
import type { Metadata } from 'next'
import { DEFAULT_THEME } from '@/shared/preferences/options'
import { readPreferences } from '@/shared/preferences/read'
import { messagesFor, readText } from '@/shared/text/server'
import { TextProvider } from '@/shared/text/text-provider'
import { ToastProvider } from '@/shared/ui/toast'
import './globals.css'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await readText()
  return {
    metadataBase: new URL(process.env.SITE_URL ?? 'http://localhost:3000'),
    title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
    description: t('app.description'),
  }
}

export default async function RootLayout({ children }: LayoutProps<'/'>) {
  const [{ locale, theme, mode }, { t }] = await Promise.all([readPreferences(), readText()])

  return (
    <html lang={locale} data-mode={mode} data-color={theme ?? DEFAULT_THEME}>
      <body>
        <TextProvider locale={locale} messages={await messagesFor(locale)}>
          <a
            href="#content"
            className="sr-only z-50 rounded-control bg-action px-4 py-3 text-on-action focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
          >
            {t('action.skip')}
          </a>
          <ToastProvider>{children}</ToastProvider>
        </TextProvider>
      </body>
    </html>
  )
}
