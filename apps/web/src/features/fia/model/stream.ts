import { type AssistantStreamEvent, isErrorCode } from '@ofix/shared'
import { z } from 'zod'

const event = z.discriminatedUnion('type', [
  z.object({ type: z.literal('text'), delta: z.string() }),
  z.object({ type: z.literal('tool'), name: z.string() }),
  z.object({ type: z.literal('done') }),
  z.object({ type: z.literal('error'), code: z.string().refine(isErrorCode) }),
])

/**
 * Reads server-sent events as they arrive. A piece of the network may end in the middle of an event,
 * or of a letter with an accent, so both wait for the rest.
 */
export async function* readEvents(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<AssistantStreamEvent> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let waiting = ''
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) return
      waiting += decoder.decode(value, { stream: true })
      const complete = waiting.split('\n\n')
      waiting = complete.pop() ?? ''
      for (const each of complete) {
        if (each.startsWith('data: ')) yield event.parse(JSON.parse(each.slice(6)))
      }
    }
  } finally {
    await reader.cancel().catch(() => undefined)
  }
}
