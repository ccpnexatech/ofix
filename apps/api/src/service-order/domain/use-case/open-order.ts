import type { CreateOrderBody } from '@ofix/shared'
import { assertBranch, type Person } from '../../../shared/domain/person.js'
import { Refusal } from '../../../shared/domain/refusal.js'
import type { OrderRepository, Registry } from '../repository/order.repository.js'

export class OpenOrder {
  constructor(
    private readonly orders: OrderRepository,
    private readonly registry: Registry,
  ) {}

  async execute(body: CreateOrderBody, person: Person) {
    const { branchId, customerId, equipmentId } = body
    assertBranch(person, branchId)
    const [branch, customer, equipment] = await Promise.all([
      this.registry.isActiveBranch(branchId),
      this.registry.isCustomer(customerId),
      this.registry.ownsEquipment(customerId, equipmentId),
    ])
    if (!branch) throw new Refusal('INVALID_BRANCH')
    if (!customer) throw new Refusal('INVALID_CUSTOMER')
    if (!equipment) throw new Refusal('INVALID_EQUIPMENT')
    return this.orders.open(
      { ...body, createdById: person.id },
      { author: { type: 'USER', id: person.id }, type: 'ORDER_CREATED', toStatus: 'RECEIVED' },
    )
  }
}
