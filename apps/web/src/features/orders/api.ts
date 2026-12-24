import 'server-only'
import {
  type CreateCustomerBody,
  type CreateEquipmentBody,
  type CreateOrderBody,
  customerDetailSchema,
  customerViewSchema,
  equipmentViewSchema,
  memberViewSchema,
  orderDetailSchema,
  orderEventSchema,
  orderRowSchema,
  paginated,
  quoteViewSchema,
  type TransitionBody,
  type UpdateOrderBody,
  type UpdateQuoteItemsBody,
} from '@ofix/shared'
import { z } from 'zod'
import { type Call, load, request } from '@/shared/http/request'

const post = <Schema extends z.ZodType>(path: string, schema: Schema, body: unknown = {}) =>
  request(path, schema, { method: 'POST', body })
const patch = <Schema extends z.ZodType>(path: string, schema: Schema, body: unknown) =>
  request(path, schema, { method: 'PATCH', body })

export const loadOrders = (query: Call['query']) =>
  load('/orders', paginated(orderRowSchema), query)
export const loadOrder = (id: string) =>
  load(`/orders/${encodeURIComponent(id)}`, orderDetailSchema)
export const loadEvents = (id: string) =>
  load(`/orders/${encodeURIComponent(id)}/events`, z.array(orderEventSchema))

/** Everyone who can receive an order. Technicians do not choose, so they get an empty list. */
export async function readTechnicians(branchId?: string) {
  const team = await request('/users', paginated(memberViewSchema), { query: { perPage: 100 } })
  if (!team.ok) return []
  return team.data.data.filter(
    (person) =>
      person.role === 'TECHNICIAN' &&
      person.isActive &&
      (!branchId || person.branchId === null || person.branchId === branchId),
  )
}

export const openOrder = (body: CreateOrderBody) => post('/orders', orderDetailSchema, body)
export const changeOrder = (id: string, body: UpdateOrderBody) =>
  patch(`/orders/${id}`, orderDetailSchema, body)
export const assignOrder = (id: string, technicianId: string) =>
  post(`/orders/${id}/assign`, orderDetailSchema, { technicianId })
export const moveOrder = (id: string, body: TransitionBody) =>
  post(`/orders/${id}/transitions`, orderDetailSchema, body)
export const returnOrder = (id: string, reportedIssue?: string) =>
  post(`/orders/${id}/warranty-reopen`, orderDetailSchema, reportedIssue ? { reportedIssue } : {})

export const startQuote = (orderId: string) => post(`/orders/${orderId}/quotes`, quoteViewSchema)
export const priceQuote = (id: string, body: UpdateQuoteItemsBody) =>
  patch(`/quotes/${id}`, quoteViewSchema, body)
export const sendQuote = (id: string) => post(`/quotes/${id}/send`, orderDetailSchema)

export const searchCustomers = (search: string) =>
  request('/customers', paginated(customerViewSchema), { query: { search, perPage: 6 } })
export const readCustomer = (id: string) => request(`/customers/${id}`, customerDetailSchema)
export const addCustomer = (body: CreateCustomerBody) =>
  post('/customers', customerViewSchema, body)
export const addEquipment = (customerId: string, body: CreateEquipmentBody) =>
  post(`/customers/${customerId}/equipments`, equipmentViewSchema, body)
