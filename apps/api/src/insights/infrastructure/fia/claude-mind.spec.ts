import type { AssistantStreamEvent } from '@ofix/shared'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { Numbers, Question, Toolbox } from '../../domain/fia.js'
import { ClaudeMind } from './claude-mind.js'

const request = vi.fn<typeof fetch>()
const bodyOf = (call: number) => JSON.parse(String(request.mock.calls[call]?.[1]?.body))
const settings = {
  apiKey: 'unit-test-key-not-real',
  model: 'claude-opus-5-6',
  effort: 'medium',
} as const
const mind = () => new ClaudeMind(settings, 'O guia.')

const reply = (stop_reason: string, content: object[]) => ({
  id: 'msg_1',
  type: 'message',
  role: 'assistant',
  model: settings.model,
  stop_reason,
  stop_sequence: null,
  usage: { input_tokens: 1, output_tokens: 1 },
  content,
})

/** The same events the API streams, for one block of each kind. */
function stream(stop_reason: string, block: { type: string; text?: string; input?: object }) {
  const empty = block.type === 'text' ? { ...block, text: '' } : { ...block, input: {} }
  const delta =
    block.type === 'text'
      ? { type: 'text_delta', text: block.text }
      : { type: 'input_json_delta', partial_json: JSON.stringify(block.input) }
  const events = [
    { type: 'message_start', message: { ...reply('', []), stop_reason: null } },
    { type: 'content_block_start', index: 0, content_block: empty },
    { type: 'content_block_delta', index: 0, delta },
    { type: 'content_block_stop', index: 0 },
    { type: 'message_delta', delta: { stop_reason }, usage: { output_tokens: 1 } },
    { type: 'message_stop' },
  ]
  const text = events.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join('')
  return new Response(text, { headers: { 'content-type': 'text/event-stream' } })
}

beforeEach(() => vi.stubGlobal('fetch', request))
afterEach(() => {
  vi.unstubAllGlobals()
  request.mockReset()
})

const question: Question = {
  messages: [{ role: 'user', content: 'Quais estão atrasadas?' }],
  locale: 'en',
  person: { id: '1', companyId: '1', branchId: null, role: 'ADMIN', name: 'Ana' },
}

it('uses the tool that Claude asks for and returns the final answer', async () => {
  request
    .mockResolvedValueOnce(
      stream('tool_use', {
        type: 'tool_use',
        ...{ id: 'toolu_1', name: 'get_overdue_orders' },
        input: {},
      }),
    )
    .mockResolvedValueOnce(stream('end_turn', { type: 'text', text: 'One order is late.' }))
  const told: AssistantStreamEvent[] = []
  const overdue = vi.fn().mockResolvedValue([{ code: 'OS-2026-0001' }])
  await mind().answer(question, { overdue } as unknown as Toolbox, (event) => told.push(event))

  expect(told).toEqual([
    { type: 'tool', name: 'get_overdue_orders' },
    { type: 'text', delta: 'One order is late.' },
    { type: 'done' },
  ])
  expect(bodyOf(0)).toMatchObject({
    model: 'claude-opus-5-6',
    max_tokens: 16_000,
    output_config: { effort: 'medium' },
  })
  expect(bodyOf(0).system).toContain('English')
  expect(bodyOf(1).messages.at(-1).content[0]).toMatchObject({
    type: 'tool_result',
    tool_use_id: 'toolu_1',
    content: '[{"code":"OS-2026-0001"}]',
  })
})

it.each([
  ['refusal', 'ASSISTANT_REFUSED'],
  ['max_tokens', 'ASSISTANT_CUT'],
])('says why the answer stopped with %s (ADR-014)', async (reason, code) => {
  request.mockResolvedValueOnce(stream(reason, { type: 'text', text: 'Par' }))
  const told: AssistantStreamEvent[] = []
  await mind().answer(question, {} as Toolbox, (event) => told.push(event))
  expect(told.at(-1)).toEqual({ type: 'error', code })
})

const numbers = {} as Numbers
const json = (stop: string, text: string) => Response.json(reply(stop, [{ type: 'text', text }]))

it('asks once more when the insights are not JSON, and never after a refusal', async () => {
  const insights = ['Primeira frase.', 'Segunda frase.', 'Terceira frase.']
  request
    .mockResolvedValueOnce(json('end_turn', 'Claro!'))
    .mockResolvedValueOnce(json('end_turn', JSON.stringify({ insights })))
  expect(await mind().explain(numbers, 'pt-BR')).toEqual(insights)
  request.mockReset().mockResolvedValue(json('refusal', ''))
  expect(await mind().explain(numbers, 'pt-BR')).toBeNull()
  expect(request).toHaveBeenCalledTimes(1)
})
