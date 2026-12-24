import 'server-only'
import {
  type CreateCustomerBody,
  type CreateEquipmentBody,
  customerDetailSchema,
  customerViewSchema,
  equipmentViewSchema,
  orderRowSchema,
  paginated,
  type UpdateCustomerBody,
  type UpdateEquipmentBody,
} from '@ofix/shared'
import { load, request } from '@/shared/http/request'

export const loadCustomers = (search: string | undefined, page: number) =>
  load('/customers', paginated(customerViewSchema), { search, page })
export const loadCustomer = (id: string) =>
  load(`/customers/${encodeURIComponent(id)}`, customerDetailSchema)
export const loadCustomerOrders = (id: string) =>
  load(`/customers/${encodeURIComponent(id)}/orders`, paginated(orderRowSchema), { perPage: 100 })

export const addCustomer = (body: CreateCustomerBody) =>
  request('/customers', customerViewSchema, { method: 'POST', body })
export const changeCustomer = (id: string, body: UpdateCustomerBody) =>
  request(`/customers/${id}`, customerViewSchema, { method: 'PATCH', body })
export const addEquipment = (customerId: string, body: CreateEquipmentBody) =>
  request(`/customers/${customerId}/equipments`, equipmentViewSchema, { method: 'POST', body })
export const changeEquipment = (id: string, body: UpdateEquipmentBody) =>
  request(`/equipments/${id}`, equipmentViewSchema, { method: 'PATCH', body })
