import type { INestApplication } from '@nestjs/common'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { Mind } from '../src/insights/domain/fia.js'
import { asUser } from './support/api.js'
import { createTestApp } from './support/app.js'
import { createBranch, createOrder, createTenant, createUser } from './support/factories.js'

const eventsOf = (text: string) =>
  text
    .split('\n\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line.replace('data: ', '')))
const textOf = (text: string) =>
  eventsOf(text)
    .map(({ delta = '' }) => delta)
    .join('')
const say = (content: string) => ({ messages: [{ role: 'user', content }] })

async function late() {
  const tenant = await createTenant()
  const branch = await createBranch(tenant.id)
  const admin = await createUser({ tenantId: tenant.id, role: 'ADMIN' })
  const promisedAt = new Date(Date.now() - 48 * 3_600_000)
  const order = await createOrder({
    tenantId: tenant.id,
    branchId: branch.id,
    createdById: admin.id,
    promisedAt,
  })
  return { admin, order, tenant, branch }
}

describe('Fia, local mind (ADR-012)', () => {
  let app: INestApplication
  beforeAll(async () => {
    app = await createTestApp()
  })
  afterAll(() => app.close())

  it('answers with the data of the shop, and only of this one', async () => {
    const [mine, other] = [await late(), await late()]
    const response = await asUser(app, mine.admin).post(
      '/assistant/chat',
      say('Quais OS estão atrasadas?'),
    )
    expect(response.status).toBe(200)
    expect(eventsOf(response.text)[0]).toEqual({ type: 'tool', name: 'get_overdue_orders' })
    expect(textOf(response.text)).toContain(mine.order.code)
    const customers = await asUser(app, other.admin).post(
      '/assistant/chat',
      say(`qual o status da ${mine.order.code}?`),
    )
    if (mine.order.code !== other.order.code) {
      expect(textOf(customers.text)).toContain('Não encontrei essa OS')
    }
  })

  it('a technician does not see the orders of others', async () => {
    const { tenant, order } = await late()
    const technician = await createUser({ tenantId: tenant.id, role: 'TECHNICIAN' })
    const response = await asUser(app, technician).post('/assistant/chat', say(`${order.code}?`))
    expect(textOf(response.text)).toContain('Não encontrei essa OS')
  })

  it('quotes the guide, and says so when it does not know', async () => {
    const { admin } = await late()
    const person = asUser(app, admin)
    const warranty = await person.post('/assistant/chat', say('Como funciona a garantia?'))
    expect(textOf(warranty.text)).toContain('90 dias')
    const unknown = await person.post('/assistant/chat', say('xyzqwerty blorp?'))
    expect(textOf(unknown.text)).toContain('Não encontrei isso na documentação')
  })

  it('explains the numbers, and remembers the answer', async () => {
    const { admin } = await late()
    const first = await asUser(app, admin).post('/assistant/dashboard-insights', {})
    expect(first.body.insights[0]).toContain('1 de 1 OS abertas')
    const second = await asUser(app, admin).post('/assistant/dashboard-insights', {})
    expect(second.body).toEqual({ ...first.body, cached: true })
  })
})

describe('Fia, any mind', () => {
  const answer = vi.fn<Mind['answer']>()
  const mind: Mind = { available: () => true, answer, explain: async () => null }

  it('sends only the end of the conversation, in the language of the person', async () => {
    const app = await createTestApp({ mind })
    const { admin } = await late()
    answer.mockImplementation(async (_question, _tools, tell) => tell({ type: 'done' }))
    const messages = Array.from({ length: 25 }, (_, n) => ({ role: 'user', content: `m${n}` }))
    await asUser(app, admin).post('/assistant/chat', { messages })
    const question = answer.mock.calls[0]?.[0]
    expect(question?.messages.map(({ content }) => content).at(0)).toBe('m15')
    expect(question?.person.id).toBe(admin.id)

    answer.mockRejectedValue(new Error('secret detail'))
    const failed = await asUser(app, admin).post('/assistant/chat', say('oi'))
    expect(eventsOf(failed.text)).toEqual([{ type: 'error', code: 'ASSISTANT_UNAVAILABLE' }])

    const statuses: number[] = []
    for (let index = 0; index < 9; index++) {
      statuses.push((await asUser(app, admin).post('/assistant/chat', say('oi'))).status)
    }
    expect(statuses.at(-1)).toBe(429)
    await app.close()
  })
})
