import 'server-only'
import { errorSentence } from '@ofix/shared'
import { cookies, headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import { z } from 'zod'
import { readPreferences } from '../preferences/read'
import { ACCESS } from '../session/cookies'

export interface Failure {
  ok: false
  code: string
  /** Ready for the person, in their language. */
  message: string
  /** Field and problem, when the form was refused. */
  fields: Record<string, string[]>
}
export type Result<Data = null> = { ok: true; data: Data } | Failure

/** Long, because the first request of the day may find the API asleep. */
const TIMEOUT_MS = 55_000
const refusal = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    fields: z.record(z.string(), z.array(z.string())).optional(),
  }),
})

export interface Call {
  method?: 'GET' | 'POST' | 'PATCH'
  body?: unknown
  query?: Record<string, string | number | undefined>
}

/** The address, the language and who is asking. The secret proves that this is the website. */
export async function callApi(
  path: string,
  { method = 'GET', body, query = {} }: Call = {},
  signal: AbortSignal | null = null,
) {
  const base = process.env.API_URL
  if (!base) throw new Error('API_URL is not set. Copy .env.example to .env.local.')
  const [{ locale }, jar, sent] = await Promise.all([readPreferences(), cookies(), headers()])
  const url = new URL(`${base}${path}`)
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') url.searchParams.set(name, String(value))
  }
  const token = jar.get(ACCESS)?.value
  const visitor = sent.get('x-forwarded-for')?.split(',')[0]?.trim()
  const secret = process.env.WEB_PROXY_SECRET
  return fetch(url, {
    method,
    signal,
    cache: 'no-store',
    headers: {
      accept: 'application/json',
      'accept-language': locale,
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(secret && visitor ? { 'x-ofix-web': secret, 'x-ofix-client-ip': visitor } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
}

async function fail(code: string): Promise<Failure> {
  const { locale } = await readPreferences()
  return { ok: false, code, message: errorSentence(code, locale), fields: {} }
}

/** Calls the API and validates the answer. An expected refusal comes back as a value. */
export async function request<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
  call: Call = {},
): Promise<Result<z.output<Schema>>> {
  let response: Response
  let payload: unknown
  try {
    response = await callApi(path, call, AbortSignal.timeout(TIMEOUT_MS))
    payload = response.status === 204 ? null : await response.json()
  } catch {
    return fail('API_UNAVAILABLE')
  }
  if (!response.ok) {
    const { data } = refusal.safeParse(payload)
    return data ? { ok: false, fields: {}, ...data.error } : fail('UNKNOWN')
  }
  const parsed = schema.safeParse(payload)
  return parsed.success ? { ok: true, data: parsed.data } : fail('UNKNOWN')
}

/** What the person may not open looks the same as what does not exist. */
const HIDDEN = new Set(['FORBIDDEN', 'OTHER_BRANCH', 'VALIDATION_FAILED'])

/** For pages: what a page cannot show without. Missing, signed out and broken each have a screen. */
export async function load<Schema extends z.ZodType>(
  path: string,
  schema: Schema,
  query?: Call['query'],
): Promise<z.output<Schema>> {
  const result = await request(path, schema, query ? { query } : {})
  if (result.ok) return result.data
  if (result.code === 'UNAUTHENTICATED') redirect('/login')
  if (HIDDEN.has(result.code) || result.code.endsWith('NOT_FOUND')) notFound()
  throw new Error(result.code)
}
