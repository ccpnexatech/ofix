import Link from 'next/link'

interface Tab {
  id: string
  label: string
  href: string
  count?: number
}

/** Tabs that change the address, so a filter can be shared, reloaded and undone with "back". */
export function LinkTabs({ label, tabs, active }: { label: string; tabs: Tab[]; active: string }) {
  return (
    <nav
      aria-label={label}
      data-tour="tabs"
      className="-mx-5 overflow-x-auto px-5 py-1 sm:-mx-1 sm:px-1"
    >
      <ul className="flex w-max rounded-group bg-soft p-1">
        {tabs.map(({ id, label: text, href, count }) => (
          <li key={id}>
            <Link
              href={href}
              scroll={false}
              aria-current={id === active ? 'true' : undefined}
              className="flex min-h-11 items-center gap-2 whitespace-nowrap rounded-control px-4 font-semibold text-muted transition-colors hover:text-ink aria-[current=true]:bg-action aria-[current=true]:text-on-action"
            >
              {text}
              {count === undefined ? null : (
                <span className="font-normal tabular-nums">{count}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
