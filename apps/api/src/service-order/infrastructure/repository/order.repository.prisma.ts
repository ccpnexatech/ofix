import type { Prisma } from '@ofix/database'
import type { ListOrdersQuery, UpdateOrderBody } from '@ofix/shared'
import type { Calendar } from '../../../shared/domain/calendar.js'
import type { Clock } from '../../../shared/domain/clock.js'
import type { OrderScope } from '../../../shared/domain/person.js'
import { COMPANY } from '../../../shared/infrastructure/database/company-scope.js'
import type { Database, Transaction } from '../../../shared/infrastructure/database/database.js'
import { contains, paginate } from '../../../shared/infrastructure/database/page.js'
import type { NewEvent, StatusChange } from '../../domain/entity/service-order.js'
import type { NewOrder, OrderRepository } from '../../domain/repository/order.repository.js'

const ROW = {
  customer: { select: { id: true, name: true, phone: true } },
  equipment: { select: { id: true, type: true, brand: true, model: true } },
  branch: { select: { id: true, name: true } },
  assignedTechnician: { select: { id: true, name: true } },
} satisfies Prisma.ServiceOrderInclude

const DETAIL = {
  ...ROW,
  customer: { select: { id: true, name: true, phone: true, email: true } },
  warrantyParent: { select: { id: true, code: true } },
  warrantyChildren: { select: { id: true, code: true }, orderBy: { createdAt: 'asc' } },
  quotes: { orderBy: { version: 'desc' }, include: { items: true } },
} satisfies Prisma.ServiceOrderInclude

/** Writes one line of the audit trail, always inside the transaction of what it describes (RN-09). */
export async function record(tx: Transaction, serviceOrderId: string, event: NewEvent) {
  const { author, ...line } = event
  await tx.orderEvent.create({
    data: {
      ...line,
      tenantId: COMPANY,
      serviceOrderId,
      actorType: author.type,
      actorId: author.id,
    },
  })
}

export class OrderRepositoryPrisma implements OrderRepository {
  constructor(
    private readonly database: Database,
    private readonly calendar: Calendar,
    private readonly clock: Clock,
  ) {}

  list(query: ListOrdersQuery, scope: OrderScope & { customerId?: string }) {
    const { search, status, overdue, priority, technicianId } = query
    const where: Prisma.ServiceOrderWhereInput = {
      ...scope,
      ...(status ? { status: { in: status } } : {}),
      ...(overdue
        ? {
            status: { notIn: ['DELIVERED', 'CANCELED'] },
            promisedAt: { lt: this.clock.now() },
          }
        : {}),
      ...(priority ? { priority } : {}),
      ...(technicianId ? { assignedTechnicianId: technicianId } : {}),
      ...(search
        ? {
            OR: [
              { code: contains(search) },
              { customer: { name: contains(search) } },
              { equipment: { brand: contains(search) } },
              { equipment: { model: contains(search) } },
            ],
          }
        : {}),
    }
    const { serviceOrder } = this.database.client
    return paginate(
      query,
      (page) =>
        serviceOrder.findMany({
          where,
          include: ROW,
          orderBy: overdue ? { promisedAt: 'asc' } : { createdAt: 'desc' },
          ...page,
        }),
      () => serviceOrder.count({ where }),
    )
  }

  async find(id: string) {
    const row = await this.database.client.serviceOrder.findUnique({ where: { id } })
    return row && { ...row, companyId: row.tenantId }
  }

  detail(id: string) {
    return this.database.client.serviceOrder.findUniqueOrThrow({ where: { id }, include: DETAIL })
  }

  async events(serviceOrderId: string) {
    const events = await this.database.client.orderEvent.findMany({
      where: { serviceOrderId },
      orderBy: { createdAt: 'asc' },
    })
    const ids = events.flatMap(({ actorId }) => actorId ?? [])
    const people = await this.database.client.user.findMany({
      where: { id: { in: ids } },
      select: { id: true, name: true },
    })
    const names = new Map(people.map(({ id, name }) => [id, name]))
    return events.map((event) => ({ ...event, actorName: names.get(event.actorId ?? '') ?? null }))
  }

  open(order: NewOrder, event: NewEvent, parentEvent?: NewEvent) {
    return this.database.client.$transaction(async (tx) => {
      const created = await tx.serviceOrder.create({
        data: { ...order, code: await this.nextCode(tx), tenantId: COMPANY },
        include: DETAIL,
      })
      await record(tx, created.id, event)
      if (parentEvent && order.warrantyParentId) {
        const metadata = { childOrderId: created.id, childOrderCode: created.code }
        await record(tx, order.warrantyParentId, { ...parentEvent, metadata })
      }
      return created
    })
  }

  async assign(id: string, assignedTechnicianId: string, event: NewEvent) {
    await this.database.client.$transaction(async (tx) => {
      await tx.serviceOrder.update({ where: { id }, data: { assignedTechnicianId } })
      await record(tx, id, event)
    })
  }

  async update(id: string, data: UpdateOrderBody) {
    await this.database.client.serviceOrder.update({ where: { id }, data })
  }

  changeStatus({ orderId, from, to, order, quote, event }: StatusChange) {
    return this.database.client.$transaction(async (tx) => {
      const { count } = await tx.serviceOrder.updateMany({
        where: { id: orderId, status: from },
        data: { ...order, status: to },
      })
      if (count === 0) return false
      if (quote) {
        const { id, ...data } = quote
        await tx.quote.update({ where: { id }, data })
      }
      await record(tx, orderId, event)
      return true
    })
  }

  /** RN-10: the increment locks the row of the year, so two orders never get the same code. */
  private async nextCode(tx: Transaction): Promise<string> {
    const key = { tenantId: this.database.company(), year: this.calendar.yearOf(this.clock.now()) }
    await tx.orderCodeSequence.createMany({ data: [key], skipDuplicates: true })
    const { lastValue } = await tx.orderCodeSequence.update({
      where: { tenantId_year: key },
      data: { lastValue: { increment: 1 } },
    })
    return `OS-${key.year}-${String(lastValue).padStart(4, '0')}`
  }
}
