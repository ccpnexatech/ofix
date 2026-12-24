import type {
  CreateCustomerBody,
  CreateEquipmentBody,
  ErrorCode,
  ListCustomersQuery,
  UpdateCustomerBody,
  UpdateEquipmentBody,
} from '@ofix/shared'
import { Refusal } from '../../../shared/domain/refusal.js'
import type { CustomerRepository } from '../repository/customer.repository.js'

export class ManageCustomers {
  constructor(private readonly customers: CustomerRepository) {}

  list(query: ListCustomersQuery) {
    return this.customers.list(query)
  }

  read(id: string) {
    return this.required('CUSTOMER_NOT_FOUND', this.customers.find(id))
  }

  add(customer: CreateCustomerBody) {
    return this.customers.add(customer)
  }

  change(id: string, changes: UpdateCustomerBody) {
    return this.required('CUSTOMER_NOT_FOUND', this.customers.change(id, changes))
  }

  addEquipment(customerId: string, equipment: CreateEquipmentBody) {
    return this.required('CUSTOMER_NOT_FOUND', this.customers.addEquipment(customerId, equipment))
  }

  changeEquipment(id: string, changes: UpdateEquipmentBody) {
    return this.required('EQUIPMENT_NOT_FOUND', this.customers.changeEquipment(id, changes))
  }

  private async required<T>(code: ErrorCode, record: Promise<T | null>): Promise<T> {
    const found = await record
    if (found === null) throw new Refusal(code)
    return found
  }
}
