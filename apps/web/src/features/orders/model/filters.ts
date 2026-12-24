import { ORDER_STATUSES, type OrderStatus, PRIORITIES, type Priority } from '@ofix/shared'
import { addressOf, pageOf, readValue, type Search } from '@/shared/http/address'
import { GROUPS, type Group } from '@/shared/orders/trail'

export const TABS = ['bench', 'customer', 'ready', 'closed', 'all'] as const
export type Tab = (typeof TABS)[number]

export interface Filters {
  tab: Tab
  q: string | undefined
  status: OrderStatus | undefined
  priority: Priority | undefined
  technicianId: string | undefined
  late: boolean
  page: number
}

const pick = <Value extends string>(options: readonly Value[], value: string | undefined) =>
  options.find((option) => option === value)

/** Reads the address. A value we do not know is ignored, never an error. */
export function filtersOf(search: Search): Filters {
  const q = readValue(search, 'q')
  return {
    // Whoever searches wants to find, in any step.
    tab: pick(TABS, readValue(search, 'tab')) ?? (q ? 'all' : 'bench'),
    q,
    status: pick(ORDER_STATUSES, readValue(search, 'status')),
    priority: pick(PRIORITIES, readValue(search, 'priority')),
    technicianId: readValue(search, 'technicianId'),
    late: readValue(search, 'late') === '1',
    page: pageOf(search),
  }
}

const isGroup = (tab: Tab): tab is Group => tab !== 'all'

/** What goes to the API. */
export function queryOf(
  { tab, q, status, priority, technicianId, late, page }: Filters,
  branchId?: string,
) {
  const statuses = status ? [status] : isGroup(tab) ? [...GROUPS[tab]] : []
  return {
    ...{ search: q, status: statuses.join(','), priority, technicianId, branchId, page },
    overdue: late ? 'true' : undefined,
  }
}

/** The same screen with something different. Changing a filter goes back to the first page. */
export function hrefWith(filters: Filters, change: Partial<Filters>, branchId?: string): string {
  const { late, page, ...next } = { ...filters, page: 1, ...change }
  return addressOf('/orders', {
    ...next,
    branchId,
    late: late ? 1 : undefined,
    page: page > 1 ? page : undefined,
  })
}

/** How many filters are on besides the tab and the search. */
export const activeFilters = ({ status, priority, technicianId, late }: Filters) =>
  [status, priority, technicianId, late].filter(Boolean).length
