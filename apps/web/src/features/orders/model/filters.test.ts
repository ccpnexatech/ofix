import { expect, it } from 'vitest'
import { activeFilters, filtersOf, hrefWith, queryOf } from './filters'

it('opens on the bench, and searches everywhere', () => {
  expect(filtersOf({}).tab).toBe('bench')
  expect(filtersOf({ q: 'dell' }).tab).toBe('all')
  expect(filtersOf({ q: 'dell', tab: 'ready' }).tab).toBe('ready')
})

it('ignores what it does not know', () => {
  const filters = filtersOf({
    tab: 'x',
    status: 'DROP',
    priority: 'URGENT',
    page: 'abc',
    late: '1',
  })
  expect(filters).toMatchObject({
    tab: 'bench',
    status: undefined,
    priority: 'URGENT',
    page: 1,
    late: true,
  })
  expect(activeFilters(filters)).toBe(2)
})

it('turns a tab into the steps of the API, and one step wins over the tab', () => {
  expect(queryOf(filtersOf({ tab: 'customer' })).status).toBe('QUOTE_SENT,REJECTED')
  expect(queryOf(filtersOf({ tab: 'all' })).status).toBe('')
  expect(queryOf(filtersOf({ tab: 'all', status: 'READY' })).status).toBe('READY')
})

it('goes back to the first page when a filter changes', () => {
  const filters = filtersOf({ tab: 'ready', page: '3', q: 'lg' })
  expect(hrefWith(filters, { page: 4 })).toBe('/orders?tab=ready&q=lg&page=4')
  expect(hrefWith(filters, { priority: 'HIGH' })).toBe('/orders?tab=ready&q=lg&priority=HIGH')
})
