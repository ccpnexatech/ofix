import type { Prisma } from '@ofix/database'
import type {
  CreateCustomerBody,
  CreateEquipmentBody,
  ListCustomersQuery,
  UpdateCustomerBody,
  UpdateEquipmentBody,
} from '@ofix/shared'
import { COMPANY } from '../../../shared/infrastructure/database/company-scope.js'
import type { Database } from '../../../shared/infrastructure/database/database.js'
import { contains, paginate } from '../../../shared/infrastructure/database/page.js'
import type { CustomerRepository } from '../../domain/repository/customer.repository.js'

export class CustomerRepositoryPrisma implements CustomerRepository {
  private readonly customers
  private readonly equipments

  constructor({ client }: Database) {
    this.customers = client.customer
    this.equipments = client.equipment
  }

  list(query: ListCustomersQuery) {
    const text = query.search
    const where: Prisma.CustomerWhereInput = text
      ? { OR: [{ name: contains(text) }, { phone: { contains: text } }, { email: contains(text) }] }
      : {}
    return paginate(
      query,
      (page) => this.customers.findMany({ where, orderBy: { name: 'asc' }, ...page }),
      () => this.customers.count({ where }),
    )
  }

  find(id: string) {
    return this.customers.findUnique({ where: { id }, include: { equipments: true } })
  }

  add(customer: CreateCustomerBody) {
    return this.customers.create({ data: { ...customer, tenantId: COMPANY } })
  }

  async change(id: string, data: UpdateCustomerBody) {
    if (!(await this.exists(id))) return null
    return this.customers.update({ where: { id }, data })
  }

  async addEquipment(customerId: string, equipment: CreateEquipmentBody) {
    if (!(await this.exists(customerId))) return null
    return this.equipments.create({ data: { ...equipment, customerId, tenantId: COMPANY } })
  }

  async changeEquipment(id: string, data: UpdateEquipmentBody) {
    if ((await this.equipments.count({ where: { id } })) === 0) return null
    return this.equipments.update({ where: { id }, data })
  }

  private async exists(id: string): Promise<boolean> {
    return (await this.customers.count({ where: { id } })) === 1
  }
}
