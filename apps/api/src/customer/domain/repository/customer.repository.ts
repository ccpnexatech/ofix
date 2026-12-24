import type {
  CreateCustomerBody,
  CreateEquipmentBody,
  ListCustomersQuery,
  Paginated,
  UpdateCustomerBody,
  UpdateEquipmentBody,
} from '@ofix/shared'

export interface Customer {
  id: string
  name: string
  phone: string
  email: string | null
  document: string | null
  address: string | null
  notes: string | null
  createdAt: Date
}

export interface Equipment {
  id: string
  customerId: string
  type: string
  brand: string
  model: string
  serialNumber: string | null
  notes: string | null
}

/** Each change gives null when the record is not in this company. */
export interface CustomerRepository {
  list(query: ListCustomersQuery): Promise<Paginated<Customer>>
  find(id: string): Promise<(Customer & { equipments: Equipment[] }) | null>
  add(customer: CreateCustomerBody): Promise<Customer>
  change(id: string, changes: UpdateCustomerBody): Promise<Customer | null>
  addEquipment(customerId: string, equipment: CreateEquipmentBody): Promise<Equipment | null>
  changeEquipment(id: string, changes: UpdateEquipmentBody): Promise<Equipment | null>
}
