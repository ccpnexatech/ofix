import { assistantChatBodySchema, errorSentence } from '@ofix/shared'
import { callApi } from '@/shared/http/request'
import { readPreferences } from '@/shared/preferences/read'

/** Passes the conversation on with the token of the cookie, which the page cannot read (ADR-016). */
export async function POST(request: Request): Promise<Response> {
  const body = assistantChatBodySchema.safeParse(await request.json().catch(() => null))
  if (!body.success) return refuse('VALIDATION_FAILED', 422)
  try {
    const answer = await callApi(
      '/assistant/chat',
      { method: 'POST', body: body.data },
      request.signal,
    )
    return new Response(answer.body, {
      status: answer.status,
      headers: {
        'content-type': answer.headers.get('content-type') ?? 'application/json',
        'cache-control': 'no-cache, no-transform',
        'x-accel-buffering': 'no',
      },
    })
  } catch {
    return refuse('API_UNAVAILABLE', 503)
  }
}

async function refuse(code: string, status: number): Promise<Response> {
  const { locale } = await readPreferences()
  return Response.json({ error: { code, message: errorSentence(code, locale) } }, { status })
}
