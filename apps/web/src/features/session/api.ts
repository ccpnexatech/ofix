import 'server-only'
import { authUserSchema, type LoginBody } from '@ofix/shared'
import { cookies } from 'next/headers'
import { z } from 'zod'
import { request } from '@/shared/http/request'
import { ACCESS, REFRESH, writeTokens } from '@/shared/session/cookies'

const signedIn = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  user: authUserSchema,
})

export async function openSession(body: LoginBody) {
  const result = await request('/auth/login', signedIn, { method: 'POST', body })
  if (result.ok) writeTokens(await cookies(), result.data)
  return result
}

/** The cookies go away even when the API does not answer: whoever leaves, leaves. */
export async function closeSession(): Promise<void> {
  const store = await cookies()
  const refreshToken = store.get(REFRESH)?.value
  if (refreshToken)
    await request('/auth/logout', z.null(), { method: 'POST', body: { refreshToken } })
  store.delete(ACCESS)
  store.delete(REFRESH)
}
