import type { AssistantStreamEvent } from '@ofix/shared'
import { expect, it } from 'vitest'
import { readEvents } from './stream'

const encode = (event: object) => `data: ${JSON.stringify(event)}\n\n`

it('joins events cut anywhere by the network, accents included', async () => {
  const sent: AssistantStreamEvent[] = [
    { type: 'tool', name: 'buscar' },
    { type: 'text', delta: 'Orçamento já está pronto' },
    { type: 'done' },
  ]
  const bytes = new TextEncoder().encode(sent.map(encode).join(''))
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const byte of bytes) controller.enqueue(Uint8Array.of(byte))
      controller.close()
    },
  })
  const received: AssistantStreamEvent[] = []
  for await (const event of readEvents(body)) received.push(event)
  expect(received).toEqual(sent)
})
