import type { Database } from '../../../shared/infrastructure/database/database.js'
import type { Registry } from '../../domain/repository/order.repository.js'

export class RegistryPrisma implements Registry {
  constructor(private readonly database: Database) {}

  async isActiveBranch(id: string) {
    return (await this.database.client.branch.count({ where: { id, isActive: true } })) === 1
  }

  async isCustomer(id: string) {
    return (await this.database.client.customer.count({ where: { id } })) === 1
  }

  async ownsEquipment(customerId: string, id: string) {
    return (await this.database.client.equipment.count({ where: { id, customerId } })) === 1
  }

  technician(id: string) {
    return this.database.client.user.findUnique({
      where: { id, isActive: true, role: 'TECHNICIAN' },
      select: { id: true, name: true, branchId: true },
    })
  }
}
