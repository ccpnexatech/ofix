import type { PrismaClient } from '@ofix/database'
import { calculateQuoteTotals, type OrderStatus, type QuoteStatus } from '@ofix/shared'
import argon2 from 'argon2'
import { COMPANIES, type CompanySeed, DEMO_PASSWORD, type OrderSeed } from './data'

const HOUR = 3_600_000
const DAY = 24 * HOUR

/** The steps an order went through until each status. */
const PATHS: Record<OrderStatus, OrderStatus[]> = {
  RECEIVED: [],
  IN_DIAGNOSIS: ['IN_DIAGNOSIS'],
  QUOTE_SENT: ['IN_DIAGNOSIS', 'QUOTE_SENT'],
  APPROVED: ['IN_DIAGNOSIS', 'QUOTE_SENT', 'APPROVED'],
  REJECTED: ['IN_DIAGNOSIS', 'QUOTE_SENT', 'REJECTED'],
  IN_REPAIR: ['IN_DIAGNOSIS', 'QUOTE_SENT', 'APPROVED', 'IN_REPAIR'],
  READY: ['IN_DIAGNOSIS', 'QUOTE_SENT', 'APPROVED', 'IN_REPAIR', 'READY'],
  DELIVERED: ['IN_DIAGNOSIS', 'QUOTE_SENT', 'APPROVED', 'IN_REPAIR', 'READY', 'DELIVERED'],
  CANCELED: ['CANCELED'],
}

const ACTION: Partial<Record<OrderStatus, string>> = {
  IN_DIAGNOSIS: 'START_DIAGNOSIS',
  QUOTE_SENT: 'SEND_QUOTE',
  APPROVED: 'APPROVE_QUOTE',
  REJECTED: 'REJECT_QUOTE',
  IN_REPAIR: 'START_REPAIR',
  READY: 'MARK_READY',
  DELIVERED: 'DELIVER',
  CANCELED: 'CANCEL',
}
const REASON: Partial<Record<OrderStatus, string>> = {
  REJECTED: 'Ficou acima do que eu esperava.',
  CANCELED: 'O cliente comprou um aparelho novo.',
}

export interface Planted {
  company: string
  mapToken: string
  quoteTokens: string[]
  team: CompanySeed['team']
}

/** Safe to repeat: what exists is kept, and the links of the waiting quotes are valid again. */
export async function plantDemo(db: PrismaClient): Promise<Planted[]> {
  const passwordHash = await argon2.hash(DEMO_PASSWORD)
  const planted: Planted[] = []
  for (const seed of COMPANIES) planted.push(await plantCompany(db, seed, passwordHash))
  return planted
}

async function plantCompany(db: PrismaClient, seed: CompanySeed, passwordHash: string): Promise<Planted> {
  const { name, slug, document } = seed
  const company = await db.tenant.upsert({
    where: { slug },
    update: { name, document },
    create: { name, slug, document },
  })
  const tenantId = company.id
  const branches = new Map<string, string>()
  for (const branch of seed.branches) {
    const where = { tenantId_name: { tenantId, name: branch.name } }
    const { id } = await db.branch.upsert({ where, update: branch, create: { ...branch, tenantId } })
    branches.set(branch.name, id)
  }
  const team = new Map<string, string>()
  for (const { branch, ...person } of seed.team) {
    const data = { ...person, branchId: (branch && branches.get(branch)) ?? null }
    const where = { tenantId_email: { tenantId, email: person.email } }
    const { id } = await db.user.upsert({ where, update: data, create: { ...data, tenantId, passwordHash } })
    team.set(`${person.role} ${branch ?? ''}`, id)
  }

  if ((await db.serviceOrder.count({ where: { tenantId } })) === 0) {
    const codes: string[] = []
    // The oldest gets the first number, as it would in real life.
    const byAge = seed.orders.map((order, index) => ({ order, index })).toSorted((a, b) => b.order.age - a.order.age)
    const ids: string[] = []
    for (const { order, index } of byAge) {
      const year = new Date().getFullYear()
      const code = `OS-${year}-${String(codes.length + 1).padStart(4, '0')}`
      codes.push(code)
      const adminId = team.get('ADMIN ') as string
      const technicianId = team.get(`TECHNICIAN ${order.branch}`) ?? team.get('TECHNICIAN ')
      const parentId = order.returnOf === undefined ? undefined : ids[order.returnOf]
      ids[index] = await plantOrder(db, order, {
        ...{ tenantId, code, adminId, parentId },
        technicianId: order.status === 'RECEIVED' ? undefined : technicianId,
        branchId: branches.get(order.branch) as string,
      })
    }
    const key = { tenantId, year: new Date().getFullYear() }
    const lastValue = codes.length
    await db.orderCodeSequence.upsert({
      where: { tenantId_year: key },
      update: { lastValue },
      create: { ...key, lastValue },
    })
  }

  const tokenExpiresAt = new Date(Date.now() + 7 * DAY)
  await db.quote.updateMany({ where: { tenantId, status: 'SENT' }, data: { tokenExpiresAt } })
  await renewExpired(db, tenantId, tokenExpiresAt)
  const waiting = await db.quote.findMany({
    where: { tenantId, status: 'SENT' },
    orderBy: { serviceOrder: { code: 'asc' } },
  })
  return {
    company: name,
    mapToken: company.publicMapToken,
    quoteTokens: waiting.map(({ publicToken }) => publicToken),
    team: seed.team,
  }
}

/** A demo left alone for a week has no open link. The last expired quote of each waiting order opens again. */
async function renewExpired(db: PrismaClient, tenantId: string, tokenExpiresAt: Date): Promise<void> {
  const orders = await db.serviceOrder.findMany({
    where: { tenantId, status: 'QUOTE_SENT' },
    include: { quotes: { orderBy: { version: 'desc' }, take: 1 } },
  })
  const ids = orders.flatMap(({ quotes }) => quotes.filter(({ status }) => status === 'EXPIRED').map(({ id }) => id))
  await db.quote.updateMany({ where: { id: { in: ids }, tenantId }, data: { status: 'SENT', tokenExpiresAt } })
}

interface Place {
  tenantId: string
  branchId: string
  code: string
  adminId: string
  technicianId: string | undefined
  parentId: string | undefined
}

async function plantOrder(db: PrismaClient, seed: OrderSeed, place: Place): Promise<string> {
  const { tenantId, adminId, technicianId } = place
  const [name, phone] = seed.customer
  const [type, brand, model] = seed.device
  const createdAt = new Date(Date.now() - seed.age * DAY - 2 * HOUR)
  const customer = (await db.customer.findFirst({ where: { tenantId, phone } })) ?? (await db.customer.create({ data: { tenantId, name, phone, createdAt } }))
  const device = { tenantId, customerId: customer.id, type, brand, model }
  const equipment = (await db.equipment.findFirst({ where: device })) ?? (await db.equipment.create({ data: device }))

  const path = PATHS[seed.status]
  // The steps share the days between the arrival and now. A delivery takes at most nine.
  const span = Math.min(seed.age, 9) * DAY + HOUR
  const at = (index: number) => new Date(createdAt.getTime() + (span * (index + 1)) / (path.length + 1))
  const when = (status: OrderStatus) => (path.includes(status) ? at(path.indexOf(status)) : null)
  const deliveredAt = when('DELIVERED')

  const order = await db.serviceOrder.create({
    data: {
      ...{ tenantId, createdAt, deliveredAt },
      code: place.code,
      branchId: place.branchId,
      customerId: customer.id,
      equipmentId: equipment.id,
      createdById: adminId,
      assignedTechnicianId: technicianId ?? null,
      warrantyParentId: place.parentId ?? null,
      status: seed.status,
      priority: seed.priority ?? 'NORMAL',
      reportedIssue: seed.issue,
      technicalDiagnosis: seed.diagnosis ?? null,
      promisedAt: seed.due === undefined ? null : new Date(Date.now() + seed.due * DAY),
      warrantyUntil: deliveredAt && new Date(deliveredAt.getTime() + 90 * DAY),
      canceledReason: seed.status === 'CANCELED' ? (REASON.CANCELED ?? null) : null,
    },
  })
  const line = { tenantId, serviceOrderId: order.id }

  await plantQuote(db, seed, { ...line, createdAt }, when)
  const byCustomer = new Set<OrderStatus>(['APPROVED', 'REJECTED'])
  await db.orderEvent.createMany({
    data: [
      { ...line, createdAt, actorType: 'USER', actorId: adminId, type: 'ORDER_CREATED', toStatus: 'RECEIVED' },
      ...path.map((toStatus, index) => {
        const customer = byCustomer.has(toStatus)
        const reason = REASON[toStatus]
        const byAdmin = toStatus === 'DELIVERED' || toStatus === 'CANCELED'
        return {
          ...line,
          type: 'STATUS_CHANGED',
          createdAt: at(index),
          actorType: customer ? ('CUSTOMER' as const) : ('USER' as const),
          actorId: customer ? null : byAdmin ? adminId : (technicianId ?? adminId),
          fromStatus: path[index - 1] ?? ('RECEIVED' as const),
          toStatus,
          metadata: { action: ACTION[toStatus] as string, ...(reason ? { reason } : {}) },
        }
      }),
    ],
  })
  return order.id
}

type Line = Pick<Place, 'tenantId'> & { serviceOrderId: string; createdAt: Date }

async function plantQuote(db: PrismaClient, seed: OrderSeed, { createdAt, ...line }: Line, when: (status: OrderStatus) => Date | null) {
  if (!seed.part || !seed.labor) return
  const priced = (kind: 'PART' | 'LABOR', [description, unitPriceCents]: [string, number]) => ({ kind, description, quantity: 1, unitPriceCents })
  const totals = calculateQuoteTotals([priced('PART', seed.part), priced('LABOR', seed.labor)])
  const rejectedAt = when('REJECTED')
  const status: QuoteStatus = seed.status === 'QUOTE_SENT' ? 'SENT' : rejectedAt ? 'REJECTED' : 'APPROVED'
  const sentAt = when('QUOTE_SENT') ?? createdAt
  await db.quote.create({
    data: {
      ...line,
      ...{ status, rejectedAt, version: 1 },
      createdAt: sentAt,
      totalCents: totals.totalCents,
      tokenExpiresAt: new Date(sentAt.getTime() + 7 * DAY),
      approvedAt: when('APPROVED'),
      rejectionReason: rejectedAt ? (REASON.REJECTED ?? null) : null,
      items: { create: totals.items },
    },
  })
}
