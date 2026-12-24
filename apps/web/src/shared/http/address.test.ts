import { expect, it } from 'vitest'
import { addressOf, localPath, pageOf, readValue } from './address'

it.each([
  ['/orders?tab=ready', '/orders?tab=ready'],
  ['//evil.com', '/dashboard'],
  ['/\\evil.com', '/dashboard'],
  ['https://evil.com', '/dashboard'],
  ['/login?next=/x', '/dashboard'],
  ['/a\tb', '/dashboard'],
  [undefined, '/dashboard'],
])('takes %s to %s after signing in', (wanted, path) => {
  expect(localPath(wanted)).toBe(path)
})

it('reads and writes the address without empty or repeated values', () => {
  expect(readValue({ q: ['a', 'b'] }, 'q')).toBeUndefined()
  expect(pageOf({ page: '-2' })).toBe(1)
  expect(pageOf({ page: '3' })).toBe(3)
  expect(addressOf('/orders', { tab: 'ready', q: undefined, page: 2 })).toBe(
    '/orders?tab=ready&page=2',
  )
  expect(addressOf('/orders', {})).toBe('/orders')
})
