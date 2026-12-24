'use client'

import type { ChatMessage } from '@ofix/shared'
import { useRef, useState } from 'react'
import { useText } from '@/shared/text/text-provider'
import { readEvents } from './stream'

export interface Turn extends ChatMessage {
  id: number
}

/** The API accepts 30 messages. The oldest leave first, and the list always starts with a question. */
const REMEMBERED = 21

/** Opens the conversation, or throws with the sentence of the refusal. */
async function openStream(history: Turn[], signal: AbortSignal, unavailable: string) {
  const messages = history.slice(-REMEMBERED).map(({ role, content }) => ({ role, content }))
  const response = await fetch('/api/assistant/chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ messages }),
    signal,
  })
  const isStream = response.headers.get('content-type')?.startsWith('text/event-stream')
  if (response.ok && isStream && response.body) return response.body
  const refusal: { error?: { message?: string } } = await response.json().catch(() => ({}))
  throw new Error(refusal.error?.message ?? unavailable)
}

export function useFia() {
  const { t, error } = useText()
  const [turns, setTurns] = useState<Turn[]>([])
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const request = useRef<AbortController | null>(null)
  const nextId = useRef(0)

  async function ask(content: string) {
    const question: Turn = { id: nextId.current++, role: 'user', content }
    const reply: Turn = { id: nextId.current++, role: 'assistant', content: '' }
    const history = [...turns, question]
    setTurns(history)
    setProblem(null)
    setBusy(true)
    request.current = new AbortController()
    try {
      const { signal } = request.current
      for await (const event of readEvents(
        await openStream(history, signal, error('ASSISTANT_UNAVAILABLE')),
      )) {
        if (event.type === 'error') throw new Error(error(event.code))
        if (event.type !== 'text') continue
        reply.content += event.delta
        setTurns([...history, { ...reply }])
      }
    } catch (failure) {
      // A question without an answer leaves the memory, because two in a row confuse the model.
      if (!reply.content) setTurns(turns)
      setProblem(sentenceOf(failure, t('page.offline')))
    } finally {
      setBusy(false)
    }
  }

  return { turns, busy, problem, ask, stop: () => request.current?.abort() }
}

/** Stopping is not a problem. The network speaks in code, and the refusals are already sentences. */
function sentenceOf(failure: unknown, offline: string): string | null {
  if (failure instanceof DOMException && failure.name === 'AbortError') return null
  return failure instanceof Error && !(failure instanceof TypeError) ? failure.message : offline
}
