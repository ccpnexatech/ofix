import type { ResponseCookie } from 'next/dist/compiled/@edge-runtime/cookies'

export const ACCESS = 'ofix_access'
export const REFRESH = 'ofix_refresh'

const SESSION_SECONDS = 7 * 24 * 60 * 60

/** Out of reach of any script of the page (ADR-016). */
const OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure:
    process.env.NODE_ENV === 'production' && !process.env.SITE_URL?.startsWith('http://localhost'),
  path: '/',
  maxAge: SESSION_SECONDS,
} satisfies Partial<ResponseCookie>

export interface Tokens {
  accessToken: string
  refreshToken: string
}

interface Writable {
  set(name: string, value: string, options: Partial<ResponseCookie>): unknown
}

export function writeTokens(store: Writable, { accessToken, refreshToken }: Tokens): void {
  store.set(ACCESS, accessToken, OPTIONS)
  store.set(REFRESH, refreshToken, OPTIONS)
}

/** Reads when the token ends, without trusting it: only the API decides if it is valid. */
export function endsSoon(token: string, now = Date.now()): boolean {
  try {
    const payload = token.split('.')[1] ?? ''
    const { exp }: { exp?: number } = JSON.parse(
      atob(payload.replaceAll('-', '+').replaceAll('_', '/')),
    )
    return (exp ?? 0) * 1000 - now < 30_000
  } catch {
    return true
  }
}
