'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { Icon, type IconName } from './icon'

export interface Page {
  href: string
  label: string
  icon: IconName
}

interface Props {
  name: string
  /** What the menu is, for screen readers. */
  label: string
  pages: Page[]
  children: ReactNode
}

/** The page itself and everything below it: an order still belongs to "Orders". */
const isHere = (href: string, pathname: string) =>
  pathname === href || pathname.startsWith(`${href}/`)

/** At the top on a computer. On a phone the pages go to the bottom, where the thumb is. */
export function Topbar({ name, label: menu, pages, children }: Props) {
  const pathname = usePathname()

  return (
    <header className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-6 gap-y-1 px-5 pt-4 lg:px-10 lg:pt-6">
      <Link
        href="/"
        className="flex min-h-11 min-w-11 items-center rounded-control font-bold font-display text-lg tracking-tight"
      >
        {name}
      </Link>
      <nav
        aria-label={menu}
        className="fixed inset-x-0 bottom-0 z-20 grid auto-cols-fr grid-flow-col border-line border-t bg-surface px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] lg:static lg:flex lg:gap-1 lg:border-0 lg:bg-transparent lg:p-0"
      >
        {pages.map(({ href, label, icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isHere(href, pathname) ? 'page' : undefined}
            className="flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 rounded-control text-muted text-xs transition-colors hover:text-ink active:bg-soft aria-[current=page]:font-semibold aria-[current=page]:text-action lg:min-h-11 lg:flex-row lg:gap-2 lg:px-4 lg:text-base lg:aria-[current=page]:bg-soft lg:aria-[current=page]:text-ink lg:hover:bg-soft"
          >
            <Icon name={icon} className="size-6 lg:size-5" />
            {label}
          </Link>
        ))}
      </nav>
      {children}
    </header>
  )
}
