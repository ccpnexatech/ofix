import { APP_NAME } from '@ofix/shared'
import type { Metadata } from 'next'
import { LoginForm } from '@/features/session/components/login-form'
import { localPath } from '@/shared/http/address'
import { TrailLine } from '@/shared/orders/trail-line'
import { readText } from '@/shared/text/server'
import { PreferencesMenu } from '@/shared/ui/preferences'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await readText()
  return { title: t('login.submit') }
}

/** The form on one side. On the other, what the product does, shown by its own signature. */
export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const [{ next }, text] = await Promise.all([searchParams, readText()])
  const { t } = text

  return (
    <main id="content" className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-5 pt-4 pb-10 sm:px-10 lg:px-16 lg:pt-6">
        <div className="flex items-center justify-between">
          <span className="font-bold font-display text-lg tracking-tight">{APP_NAME}</span>
          <PreferencesMenu />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <h1 className="font-semibold text-2xl">{t('login.title')}</h1>
          <p className="mt-2 mb-8 text-muted">{t('login.hint')}</p>
          <LoginForm next={localPath(next)} />
        </div>
      </div>
      <aside className="hidden flex-col justify-center bg-hero p-16 text-on-hero lg:flex">
        <p className="max-w-lg text-balance font-display font-semibold text-3xl leading-tight tracking-tight">
          {t('login.promise')}
        </p>
        <p className="mt-4 mb-12 max-w-md text-lg">{t('login.promiseHint')}</p>
        <div className="max-w-xl">
          <TrailLine status="IN_REPAIR" text={text} />
        </div>
      </aside>
    </main>
  )
}
