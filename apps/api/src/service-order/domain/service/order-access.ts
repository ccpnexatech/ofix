import { Role } from '@ofix/shared'
import { assertBranch, type Person } from '../../../shared/domain/person.js'
import { Refusal } from '../../../shared/domain/refusal.js'
import type { ServiceOrder } from '../entity/service-order.js'
import type { OrderRepository } from '../repository/order.repository.js'

/** Finds the order and checks that the person may open it (RN-12). */
export class OrderAccess {
  constructor(private readonly orders: OrderRepository) {}

  async open(id: string, person: Person): Promise<ServiceOrder> {
    const order = await this.orders.find(id)
    if (!order) throw new Refusal('ORDER_NOT_FOUND')
    assertBranch(person, order.branchId)
    return order
  }

  /** Quotes belong to the administrator and to the technician of the order. */
  async openToQuote(id: string, person: Person): Promise<ServiceOrder> {
    const order = await this.open(id, person)
    assertTechnicianOf(order, person)
    return order
  }
}

export function assertTechnicianOf(order: ServiceOrder, person: Person): void {
  if (person.role === Role.TECHNICIAN && order.assignedTechnicianId !== person.id) {
    throw new Refusal('NOT_ASSIGNED_TO_YOU')
  }
}
