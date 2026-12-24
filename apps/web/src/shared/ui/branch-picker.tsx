'use client'

import type { BranchSummary } from '@ofix/shared'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useTransition } from 'react'
import { useText } from '../text/text-provider'
import { Icon } from './icon'

/** Kept in the address. Whoever works at one branch never sees it. */
export function BranchPicker({
  branches,
  value,
}: {
  branches: BranchSummary[]
  value: string | undefined
}) {
  const { t } = useText()
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams()
  const [busy, start] = useTransition()
  if (branches.length < 2) return null

  function choose(branchId: string) {
    const next = new URLSearchParams(search)
    next.delete('page')
    if (branchId) next.set('branchId', branchId)
    else next.delete('branchId')
    start(() => router.replace(`${pathname}?${next}`, { scroll: false }))
  }

  return (
    <label
      data-tour="branch-picker"
      aria-busy={busy}
      className="relative block aria-busy:opacity-60"
    >
      <span className="sr-only">{t('branch.choose')}</span>
      <Icon name="pin" className="pointer-events-none absolute top-3.5 left-4 size-5 text-muted" />
      <select
        value={value ?? ''}
        onChange={(event) => choose(event.target.value)}
        className="min-h-12 rounded-control bg-surface pr-4 pl-11 font-semibold ring-1 ring-edge ring-inset transition-shadow hover:ring-ink"
      >
        <option value="">{t('branch.all')}</option>
        {branches.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  )
}
