'use client'

import { type MemberView, ORDER_STATUSES, PRIORITIES } from '@ofix/shared'
import Form from 'next/form'
import Link from 'next/link'
import { useRef } from 'react'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { Select } from '@/shared/ui/field'
import { Icon } from '@/shared/ui/icon'
import { activeFilters, type Filters, hrefWith } from '../model/filters'

interface Props {
  filters: Filters
  branchId: string | undefined
  technicians: MemberView[]
}

/** Out of the way until someone needs them. The number says when they are on. */
export function OrderFilters({ filters, branchId, technicians }: Props) {
  const { t } = useText()
  const panel = useRef<HTMLDivElement>(null)
  const active = activeFilters(filters)
  const cleared = { status: undefined, priority: undefined, technicianId: undefined, late: false }
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        popoverTarget="order-filters"
        data-tour="filters"
        className="inline-flex min-h-12 items-center gap-2 rounded-control bg-soft px-5 font-semibold transition-colors hover:bg-line"
      >
        <Icon name="settings" />
        {t('filters.title')}
        {active > 0 ? (
          <span className="grid size-6 place-items-center rounded-full bg-accent text-on-accent text-xs">
            {active}
          </span>
        ) : null}
      </button>
      {active > 0 ? (
        <Link
          href={hrefWith(filters, cleared, branchId)}
          className="flex min-h-12 items-center rounded-control px-4 font-semibold text-muted transition-colors hover:bg-soft hover:text-ink"
        >
          {t('filters.clear')}
        </Link>
      ) : null}
      <div
        ref={panel}
        id="order-filters"
        popover="auto"
        className="m-auto w-96 max-w-[calc(100%-2rem)] rounded-card border border-line bg-surface p-6 text-ink transition-[scale,opacity] duration-base backdrop:bg-[rgb(var(--shade)/0.5)] starting:open:scale-97 starting:open:opacity-0"
      >
        <Form action="/orders" onSubmit={() => panel.current?.hidePopover()} className="space-y-5">
          <input type="hidden" name="tab" value={filters.tab} />
          {filters.q ? <input type="hidden" name="q" value={filters.q} /> : null}
          {branchId ? <input type="hidden" name="branchId" value={branchId} /> : null}
          <h2 className="font-semibold text-xl">{t('filters.title')}</h2>
          <Select label={t('filters.status')} name="status" defaultValue={filters.status ?? ''}>
            <option value="">{t('filters.any')}</option>
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {t(`status.${status}`)}
              </option>
            ))}
          </Select>
          <Select
            label={t('filters.priority')}
            name="priority"
            defaultValue={filters.priority ?? ''}
          >
            <option value="">{t('filters.any')}</option>
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {t(`priority.${priority}`)}
              </option>
            ))}
          </Select>
          {technicians.length > 0 ? (
            <Select
              label={t('filters.technician')}
              name="technicianId"
              defaultValue={filters.technicianId ?? ''}
            >
              <option value="">{t('filters.any')}</option>
              {technicians.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </Select>
          ) : null}
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              name="late"
              value="1"
              defaultChecked={filters.late}
              className="size-5 accent-[rgb(var(--action))]"
            />
            {t('filters.late')}
          </label>
          <Button type="submit" className="w-full">
            {t('filters.apply')}
          </Button>
        </Form>
      </div>
    </div>
  )
}
