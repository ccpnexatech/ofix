import type { ReactNode } from 'react'

/** The base of every block of content. One level only: a card never goes inside another. */
export const CARD = 'rounded-card border border-line bg-surface p-6 sm:p-8'

export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-card border border-line bg-surface p-6 sm:p-8">
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-muted">{children}</p>
    </div>
  )
}
