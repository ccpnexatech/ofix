import { canEditField, Role, type UpdateOrderBody } from '@ofix/shared'
import type { Person } from '../../../shared/domain/person.js'
import { Refusal } from '../../../shared/domain/refusal.js'
import type { OrderRepository } from '../repository/order.repository.js'
import { assertTechnicianOf, type OrderAccess } from '../service/order-access.js'

export class UpdateOrder {
  constructor(
    private readonly orders: OrderRepository,
    private readonly access: OrderAccess,
  ) {}

  async execute(id: string, changes: UpdateOrderBody, person: Person) {
    const order = await this.access.open(id, person)
    const fields = Object.keys(changes) as (keyof UpdateOrderBody)[]
    this.assertRole(fields, person)
    assertTechnicianOf(order, person)
    if (!fields.every((field) => canEditField(field, order.status))) {
      throw new Refusal('FIELD_LOCKED')
    }
    await this.orders.update(id, changes)
    return this.orders.detail(id)
  }

  /** The diagnosis is technical work. The rest is the counter's. */
  private assertRole(fields: (keyof UpdateOrderBody)[], { role }: Person): void {
    if (role === Role.TECHNICIAN && fields.some((field) => field !== 'technicalDiagnosis')) {
      throw new Refusal('DIAGNOSIS_ONLY')
    }
    if (role === Role.ATTENDANT && fields.includes('technicalDiagnosis')) {
      throw new Refusal('DIAGNOSIS_BY_TECHNICIAN')
    }
  }
}
