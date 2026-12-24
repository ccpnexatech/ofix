import Link from 'next/link'
import { CARD } from '@/shared/ui/card'
import { Icon } from '@/shared/ui/icon'

export interface Bar {
  id: string
  label: string
  value: number
  shown: string
  detail?: string | undefined
  href: string
}

interface Props {
  title: string
  subject: string
  bars: Bar[]
  tour: string
}

/** Bars with the value beside each name. Each one opens the list behind the number. */
export function Bars({ title, subject, bars, tour }: Props) {
  const top = Math.max(...bars.map(({ value }) => value), 1)
  // With a tie nobody stands out, so nobody is painted.
  const leaders = bars.filter(({ value }) => value === top).length
  return (
    <figure data-tour={tour} className={`flex flex-col ${CARD}`}>
      <figcaption>
        <h2 className="font-semibold text-lg">{title}</h2>
        <p className="mt-1 text-muted">{subject}</p>
      </figcaption>
      <ul className="-mx-3 mt-5 flex flex-1 flex-col justify-evenly gap-1">
        {bars.map(({ id, label, value, shown, detail, href }) => (
          <li key={id}>
            <Link
              href={href}
              className="group block rounded-control px-3 py-2.5 transition-colors hover:bg-page"
            >
              <span className="flex items-baseline justify-between gap-4">
                <span>
                  {label}
                  {detail ? <span className="block text-muted text-sm">{detail}</span> : null}
                </span>
                <span className="flex items-center gap-1 font-semibold tabular-nums">
                  {shown}
                  <Icon name="chevron" className="size-4 text-muted" />
                </span>
              </span>
              <span className="mt-2 block h-2.5 rounded-chip bg-soft">
                <span
                  aria-hidden="true"
                  style={{ width: `${(value / top) * 100}%` }}
                  className={`block h-full rounded-chip ${value === top && leaders === 1 ? 'bg-action' : 'bg-quiet'}`}
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </figure>
  )
}
