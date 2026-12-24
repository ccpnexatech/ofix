import { APP_NAME, type Role } from '@ofix/shared'
import type { Text } from '@/design/text'
import { FiaButton } from '@/features/fia/components/fia-button'
import { signOut } from '@/features/session/actions'
import { AccountCard } from '@/features/session/components/account-card'
import { readSession } from '@/shared/session/read'
import { readText } from '@/shared/text/server'
import { rememberTour } from '@/shared/tour/actions'
import { GuidedTour } from '@/shared/tour/guided-tour'
import { PreferencesMenu } from '@/shared/ui/preferences'
import { type Page, Topbar } from '@/shared/ui/topbar'
import { toursOf } from '@/tours/tours'

function pagesOf(role: Role, { t }: Text): Page[] {
  return [
    { href: '/dashboard', label: t('nav.dashboard'), icon: 'panel' },
    { href: '/orders', label: t('nav.orders'), icon: 'wrench' },
    { href: '/customers', label: t('nav.customers'), icon: 'users' },
    { href: '/branches/map', label: t('nav.branches'), icon: 'pin' },
    ...(role === 'ADMIN'
      ? [{ href: '/settings/users', label: t('nav.team'), icon: 'team' } as const]
      : []),
  ]
}

export default async function AppLayout({ children }: LayoutProps<'/'>) {
  const [session, text] = await Promise.all([readSession(), readText()])
  const { user } = session

  return (
    <>
      <Topbar name={APP_NAME} label={text.t('nav.main')} pages={pagesOf(user.role, text)}>
        <div className="ml-auto flex items-center gap-1">
          <FiaButton />
          <GuidedTour
            tours={toursOf(user.role, text)}
            seen={session.completedTours}
            onSeen={rememberTour}
          />
          <PreferencesMenu>
            <AccountCard session={session} text={text} signOut={signOut} />
          </PreferencesMenu>
        </div>
      </Topbar>
      <main
        id="content"
        className="mx-auto w-full max-w-7xl px-5 pt-6 pb-28 lg:px-10 lg:pt-10 lg:pb-12"
      >
        {children}
      </main>
    </>
  )
}
