import Link from 'next/link'
import { readText } from '@/shared/text/server'

export default async function NotFoundPage() {
  const { t } = await readText()

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-16 lg:px-10">
      <h1 className="font-semibold text-2xl">{t('page.missing')}</h1>
      <p className="mt-3 mb-6 text-muted">{t('page.missingHint')}</p>
      <Link
        href="/"
        className="inline-flex min-h-12 items-center rounded-control bg-action px-5 font-semibold text-on-action"
      >
        {t('action.home')}
      </Link>
    </div>
  )
}
