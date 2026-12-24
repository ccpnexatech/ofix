import type { INestApplication } from '@nestjs/common'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { runInCompany } from '../src/shared/infrastructure/database/company-context.js'
import { Database } from '../src/shared/infrastructure/database/database.js'
import { asUser } from './support/api.js'
import { createTestApp } from './support/app.js'
import { createBranch, createOrder, createTenant, createUser, testDb } from './support/factories.js'

async function shop() {
  const tenant = await createTenant()
  const branch = await createBranch(tenant.id)
  const admin = await createUser({ tenantId: tenant.id, role: 'ADMIN' })
  const order = await createOrder({
    tenantId: tenant.id,
    branchId: branch.id,
    createdById: admin.id,
  })
  return { tenant, branch, admin, order }
}

describe('RN-11: company scope (ADR-002)', () => {
  let app: INestApplication
  let database: Database
  beforeAll(async () => {
    app = await createTestApp()
    database = app.get(Database)
  })
  afterAll(() => app.close())

  it('refuses a query with no company', async () => {
    await expect(database.client.customer.findMany()).rejects.toThrow('without a company')
  })

  it('reads and writes only inside the company, even when asked for another', async () => {
    const [mine, other] = [await shop(), await shop()]
    await runInCompany(mine.tenant.id, async () => {
      const { client } = database
      expect(await client.serviceOrder.findUnique({ where: { id: other.order.id } })).toBeNull()
      const spoofed = { tenantId: other.tenant.id }
      const rows = await client.serviceOrder.findMany({ where: spoofed })
      expect(rows.map(({ id }) => id)).toEqual([mine.order.id])
      const { count } = await client.serviceOrder.updateMany({ data: { priority: 'LOW' } })
      expect(count).toBe(1)
      const created = await client.customer.create({
        data: { name: 'Ana', phone: '85999990000', tenantId: other.tenant.id },
      })
      expect(created.tenantId).toBe(mine.tenant.id)
    })
  })
})

describe('what the database refuses by itself (ADR-017)', () => {
  it('an order that points to a branch of another company', async () => {
    const [mine, other] = [await shop(), await shop()]
    const change = testDb().serviceOrder.update({
      where: { id: mine.order.id },
      data: { branchId: other.branch.id },
    })
    await expect(change).rejects.toThrow()
  })

  it('two open quotes in the same order', async () => {
    const { tenant, order } = await shop()
    const draft = (version: number) =>
      testDb().quote.create({ data: { tenantId: tenant.id, serviceOrderId: order.id, version } })
    await draft(1)
    await expect(draft(2)).rejects.toThrow()
  })

  it('an amount that does not match', async () => {
    const { tenant, order } = await shop()
    const item = { kind: 'PART', description: 'Tela', quantity: 2, unitPriceCents: 100 } as const
    const quote = testDb().quote.create({
      data: {
        tenantId: tenant.id,
        serviceOrderId: order.id,
        version: 1,
        items: { create: [{ ...item, subtotalCents: 150 }] },
      },
    })
    await expect(quote).rejects.toThrow()
  })

  it('any change in the audit trail', async () => {
    const { tenant, order } = await shop()
    const event = await testDb().orderEvent.create({
      data: { tenantId: tenant.id, serviceOrderId: order.id, actorType: 'SYSTEM', type: 'X' },
    })
    const where = { id: event.id }
    await expect(testDb().orderEvent.update({ where, data: { type: 'Y' } })).rejects.toThrow()
    await expect(testDb().orderEvent.delete({ where })).rejects.toThrow()
  })
})

describe('two people at the same time', () => {
  it('RN-09: one cancels, the other learns that the order changed, and one event is written', async () => {
    const app = await createTestApp()
    const { admin, order } = await shop()
    const cancel = () =>
      asUser(app, admin).post(`/orders/${order.id}/transitions`, {
        action: 'CANCEL',
        payload: { reason: 'cliente desistiu do reparo' },
      })
    const answers = await Promise.all([cancel(), cancel(), cancel()])
    const statuses = answers.map(({ status }) => status)
    expect(statuses.filter((status) => status === 201)).toHaveLength(1)
    for (const { status, body } of answers) {
      if (status !== 201)
        expect(['ORDER_CHANGED', 'TRANSITION_NOT_ALLOWED']).toContain(body.error.code)
    }
    const written = await testDb().orderEvent.count({
      where: { serviceOrderId: order.id, type: 'STATUS_CHANGED' },
    })
    expect(written).toBe(1)
    await app.close()
  })
})
