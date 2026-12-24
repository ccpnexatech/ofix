import type { ListOrdersQuery } from '@ofix/shared'
import { branchScope, type Person } from '../../../shared/domain/person.js'
import { Refusal } from '../../../shared/domain/refusal.js'
import type { OrderRepository, Registry } from '../repository/order.repository.js'
import type { OrderAccess } from '../service/order-access.js'

export class ReadOrders {
  constructor(
    private readonly orders: OrderRepository,
    private readonly registry: Registry,
    private readonly access: OrderAccess,
  ) {}

  list(query: ListOrdersQuery, person: Person) {
    return this.orders.list(query, branchScope(person, query.branchId))
  }

  async ofCustomer(customerId: string, query: ListOrdersQuery, person: Person) {
    if (!(await this.registry.isCustomer(customerId))) throw new Refusal('CUSTOMER_NOT_FOUND')
    return this.orders.list(query, { ...branchScope(person, query.branchId), customerId })
  }

  async detail(id: string, person: Person) {
    await this.access.open(id, person)
    return this.orders.detail(id)
  }

  async events(id: string, person: Person) {
    await this.access.open(id, person)
    return this.orders.events(id)
  }
}
