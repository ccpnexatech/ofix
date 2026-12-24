// @vitest-environment node
import { NextRequest } from 'next/server'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { proxy } from './proxy'

const token = (seconds: number) =>
  `a.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + seconds }))}.c`
const visit = (cookie: string) =>
  proxy(new NextRequest('http://site.test/orders?tab=ready', { headers: { cookie } }))
const api = vi.fn<typeof fetch>()

beforeEach(() => vi.stubGlobal('fetch', api))
afterEach(() => vi.clearAllMocks())

it('does not ask the API while the token is good', async () => {
  const response = await visit(`ofix_access=${token(600)}; ofix_refresh=r`)
  expect(response.headers.get('x-middleware-next')).toBe('1')
  expect(api).not.toHaveBeenCalled()
})

it('renews a token near its end, and the page and the browser get the new one', async () => {
  api.mockResolvedValue(Response.json({ accessToken: 'new-access', refreshToken: 'new-refresh' }))
  const response = await visit(`ofix_access=${token(5)}; ofix_refresh=old`)
  expect(response.headers.get('x-middleware-request-cookie')).toContain('new-access')
  const [first] = response.headers.getSetCookie()
  expect(first).toMatch(/ofix_access=new-access.*HttpOnly/i)
})

it('sends to the login who has no valid session, and remembers the page', async () => {
  api.mockResolvedValue(Response.json({}, { status: 401 }))
  const response = await visit(`ofix_access=${token(-5)}; ofix_refresh=stolen`)
  expect(response.headers.get('location')).toBe(
    'http://site.test/login?next=%2Forders%3Ftab%3Dready',
  )
  expect(response.headers.getSetCookie().join()).toContain('ofix_refresh=;')
})

/** The free server sleeps. Nobody loses the session because the API took long to wake up. */
it.each([
  ['does not answer', () => Promise.reject(new TypeError('fetch failed'))],
  ['is starting', async () => new Response('starting', { status: 503 })],
  ['is limiting', async () => Response.json({}, { status: 429 })],
])('keeps the session when the API %s', async (_situation, answer) => {
  api.mockImplementation(answer)
  const response = await visit(`ofix_access=${token(-5)}; ofix_refresh=mine`)
  expect(response.headers.get('location')).toBeNull()
  expect(response.headers.getSetCookie()).toEqual([])
})
