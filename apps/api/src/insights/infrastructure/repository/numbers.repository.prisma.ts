import type { Prisma } from '@ofix/database'
import { ORDER_STATUSES, OrderStatus, type Priority } from '@ofix/shared'
import type { OrderScope } from '../../../shared/domain/person.js'
import type { Database } from '../../../shared/infrastructure/database/database.js'
import { contains } from '../../../shared/infrastructure/database/page.js'
import type {
  NotesRepository,
  NumbersRepository,
  OrderNote,
} from '../../domain/repository/numbers.repository.js'

const OPEN = { notIn: [OrderStatus.DELIVERED, OrderStatus.CANCELED] }
const inScope = ({ branchId, technicianId }: OrderScope): Prisma.ServiceOrderWhereInput => ({
  ...(branchId ? { branchId } : {}),
  ...(technicianId ? { assignedTechnicianId: technicianId } : {}),
})

export class NumbersRepositoryPrisma implements NumbersRepository {
  private readonly orders
  private readonly quotes
  private readonly branches

  constructor({ client }: Database) {
    this.orders = client.serviceOrder
    this.quotes = client.quote
    this.branches = client.branch
  }

  countOpen(scope: OrderScope) {
    return this.orders.count({ where: { ...inScope(scope), status: OPEN } })
  }

  countOverdue(scope: OrderScope, now: Date) {
    const where = { ...inScope(scope), status: OPEN, promisedAt: { lt: now } }
    return this.orders.count({ where })
  }

  async deliveries(scope: OrderScope, from: Date, to: Date) {
    const rows = await this.orders.findMany({
      where: { ...inScope(scope), status: 'DELIVERED', deliveredAt: { gte: from, lte: to } },
      select: {
        createdAt: true,
        deliveredAt: true,
        quotes: { where: { status: 'APPROVED' }, orderBy: { version: 'desc' }, take: 1 },
      },
    })
    return rows.flatMap(({ createdAt, deliveredAt, quotes }) =>
      deliveredAt ? [{ createdAt, deliveredAt, revenueCents: quotes[0]?.totalCents ?? 0 }] : [],
    )
  }

  async answers(scope: OrderScope, from: Date, to: Date) {
    const serviceOrder = inScope(scope)
    const period = { gte: from, lte: to }
    const [approved, rejected] = await Promise.all([
      this.quotes.count({ where: { approvedAt: period, serviceOrder } }),
      this.quotes.count({ where: { rejectedAt: period, serviceOrder } }),
    ])
    return { approved, rejected }
  }

  async byStatus(scope: OrderScope) {
    const groups = await this.orders.groupBy({
      by: ['status'],
      where: inScope(scope),
      _count: { _all: true },
    })
    const counts = new Map(groups.map(({ status, _count }) => [status, _count._all]))
    return ORDER_STATUSES.map((status) => ({ status, count: counts.get(status) ?? 0 }))
  }

  activeBranches() {
    return this.branches.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    })
  }
}

const NOTE = {
  customer: { select: { name: true } },
  equipment: { select: { type: true, brand: true, model: true } },
  branch: { select: { name: true } },
  assignedTechnician: { select: { name: true } },
} satisfies Prisma.ServiceOrderInclude
type Row = Prisma.ServiceOrderGetPayload<{ include: typeof NOTE }>

const toNote = ({ equipment: { type, brand, model }, ...row }: Row): OrderNote => ({
  code: row.code,
  status: row.status,
  priority: row.priority,
  customer: row.customer.name,
  equipment: `${type} ${brand} ${model}`,
  branch: row.branch.name,
  technician: row.assignedTechnician?.name ?? null,
  promisedAt: row.promisedAt,
})

const AT_MOST = 10

export class NotesRepositoryPrisma implements NotesRepository {
  private readonly rows
  private readonly people

  constructor({ client }: Database) {
    this.rows = client.serviceOrder
    this.people = client.customer
  }

  async order(scope: OrderScope, code: string) {
    const where = { ...inScope(scope), code: { equals: code, mode: 'insensitive' as const } }
    const row = await this.rows.findFirst({ where, include: NOTE })
    return row && toNote(row)
  }

  async orders(scope: OrderScope, filter: { status?: OrderStatus; priority?: Priority }) {
    const where = { ...inScope(scope), ...filter }
    const orderBy = { createdAt: 'desc' } as const
    return (await this.rows.findMany({ where, include: NOTE, orderBy, take: AT_MOST })).map(toNote)
  }

  async overdue(scope: OrderScope, now: Date) {
    const where = { ...inScope(scope), status: OPEN, promisedAt: { lt: now } }
    const orderBy = { promisedAt: 'asc' } as const
    return (await this.rows.findMany({ where, include: NOTE, orderBy, take: AT_MOST })).map(toNote)
  }

  customers(scope: OrderScope, name: string) {
    return this.people.findMany({
      where: { name: contains(name) },
      take: 3,
      select: {
        name: true,
        phone: true,
        email: true,
        orders: {
          where: inScope(scope),
          orderBy: { createdAt: 'desc' },
          take: 3,
          select: { code: true, status: true },
        },
      },
    })
  }
}
