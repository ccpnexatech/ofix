import { OrderStatus } from '@ofix/shared'
import type { Person } from '../../../shared/domain/person.js'
import { Refusal } from '../../../shared/domain/refusal.js'
import type { OrderRepository, Registry } from '../repository/order.repository.js'
import type { OrderAccess } from '../service/order-access.js'

export class AssignTechnician {
  constructor(
    private readonly orders: OrderRepository,
    private readonly registry: Registry,
    private readonly access: OrderAccess,
  ) {}

  async execute(orderId: string, technicianId: string, person: Person) {
    const order = await this.access.open(orderId, person)
    if (order.status === OrderStatus.DELIVERED || order.status === OrderStatus.CANCELED) {
      throw new Refusal('ORDER_CLOSED')
    }
    const technician = await this.registry.technician(technicianId)
    if (!technician) throw new Refusal('INVALID_TECHNICIAN')
    if (technician.branchId !== null && technician.branchId !== order.branchId) {
      throw new Refusal('TECHNICIAN_OTHER_BRANCH')
    }
    await this.orders.assign(orderId, technicianId, {
      author: { type: 'USER', id: person.id },
      type: 'TECHNICIAN_ASSIGNED',
      metadata: { technicianId, technicianName: technician.name },
    })
    return this.orders.detail(orderId)
  }
}
