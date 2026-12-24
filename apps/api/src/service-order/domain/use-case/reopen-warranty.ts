import { canReopenWarranty, Priority } from '@ofix/shared'
import type { Clock } from '../../../shared/domain/clock.js'
import type { Person } from '../../../shared/domain/person.js'
import { Refusal } from '../../../shared/domain/refusal.js'
import type { OrderRepository } from '../repository/order.repository.js'
import type { OrderAccess } from '../service/order-access.js'

/** RN-07: the original stays delivered. The return is a new order, linked to it, with high priority. */
export class ReopenWarranty {
  constructor(
    private readonly orders: OrderRepository,
    private readonly access: OrderAccess,
    private readonly clock: Clock,
  ) {}

  async execute(orderId: string, reportedIssue: string | undefined, person: Person) {
    const original = await this.access.open(orderId, person)
    const { warrantyUntil } = original
    const check = canReopenWarranty(original.status, { warrantyUntil, now: this.clock.now() })
    if (!check.ok) {
      const date = warrantyUntil?.toISOString().slice(0, 10).split('-').reverse().join('/') ?? ''
      throw new Refusal(check.code, { date })
    }
    const author = { type: 'USER', id: person.id } as const
    return this.orders.open(
      {
        branchId: original.branchId,
        customerId: original.customerId,
        equipmentId: original.equipmentId,
        reportedIssue: reportedIssue ?? `Retorno em garantia da ${original.code}`,
        priority: original.priority === Priority.URGENT ? Priority.URGENT : Priority.HIGH,
        createdById: person.id,
        warrantyParentId: original.id,
      },
      {
        author,
        type: 'ORDER_CREATED',
        toStatus: 'RECEIVED',
        metadata: { warrantyParentId: original.id, warrantyParentCode: original.code },
      },
      { author, type: 'WARRANTY_REOPENED' },
    )
  }
}
