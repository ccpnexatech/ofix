import { type NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { ACCESS, endsSoon, REFRESH, type Tokens, writeTokens } from './shared/session/cookies'

const tokens = z.object({ accessToken: z.string(), refreshToken: z.string() })

async function renew(refreshToken: string): Promise<Tokens | null> {
  try {
    const response = await fetch(`${process.env.API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
      signal: AbortSignal.timeout(8_000),
    })
    return response.ok ? tokens.parse(await response.json()) : null
  } catch {
    return null
  }
}

/** Every page behind the login passes here first, so it always reads with a valid token (ADR-016). */
export async function proxy(request: NextRequest) {
  const access = request.cookies.get(ACCESS)?.value
  const refresh = request.cookies.get(REFRESH)?.value
  if (access && !endsSoon(access)) return NextResponse.next()

  const renewed = refresh ? await renew(refresh) : null
  if (!renewed) {
    const { pathname, search } = request.nextUrl
    const login = new URL('/login', request.url)
    if (pathname !== '/') login.searchParams.set('next', `${pathname}${search}`)
    const response = NextResponse.redirect(login)
    response.cookies.delete(ACCESS)
    response.cookies.delete(REFRESH)
    return response
  }
  // The page reads the new token now, and the browser keeps it for the next one.
  request.cookies.set(ACCESS, renewed.accessToken)
  request.cookies.set(REFRESH, renewed.refreshToken)
  const response = NextResponse.next({ request: { headers: request.headers } })
  writeTokens(response.cookies, renewed)
  return response
}

export const config = {
  matcher: ['/((?!login|q/|m/|_next/|icon.svg|robots.txt|.*\\.(?:png|jpg|svg|ico)$).*)'],
}
