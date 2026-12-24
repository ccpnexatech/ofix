import type { ReactNode } from 'react'
import { Icon } from './icon'

/** Something went wrong: what happened, and the way out right below. */
export function ProblemNotice({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="flex gap-3 rounded-control bg-danger-soft p-4">
      <Icon name="alert" className="mt-0.5 size-5 text-danger" />
      <div className="min-w-0 flex-1 space-y-3">{children}</div>
    </div>
  )
}
