import type { ReactNode } from 'react'
import { PreferencesMenu } from './preferences'

/** For whoever opens a link: the name of the shop, and nothing of the system. */
export function PublicFrame({
  name,
  wide = false,
  children,
}: {
  name: string
  wide?: boolean
  children: ReactNode
}) {
  return (
    <div className={`mx-auto w-full px-5 pt-4 sm:pt-6 ${wide ? 'max-w-5xl' : 'max-w-2xl'}`}>
      <header className="flex min-h-11 items-center justify-between gap-4">
        <span className="font-bold font-display text-lg tracking-tight">{name}</span>
        <PreferencesMenu />
      </header>
      <main id="content" className="pt-6">
        {children}
      </main>
    </div>
  )
}
