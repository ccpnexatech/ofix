import type { ReactNode } from 'react'

interface Props {
  /** The reading of the screen, not only its name. */
  title: string
  hint: string
  /** The main step of the screen, at most one. */
  children?: ReactNode
}

export function PageTitle({ title, hint, children }: Props) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 sm:mb-8">
      <div>
        <h1 className="font-semibold text-2xl">{title}</h1>
        <p className="mt-2 text-muted">{hint}</p>
      </div>
      {children}
    </div>
  )
}
