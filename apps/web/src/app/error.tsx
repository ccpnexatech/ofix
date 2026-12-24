'use client'

import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { t } = useText()
  const router = useRouter()
  const [busy, start] = useTransition()

  /** The data comes from the server, so drawing the same page again would only repeat the problem. */
  const retry = () =>
    start(() => {
      router.refresh()
      reset()
    })

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-16 lg:px-10">
      <h1 className="font-semibold text-2xl">{t('page.failed')}</h1>
      <p className="mt-3 mb-6 text-muted">{t('page.failedHint')}</p>
      <Button busy={busy} onClick={retry}>
        {t('action.retry')}
      </Button>
    </div>
  )
}
