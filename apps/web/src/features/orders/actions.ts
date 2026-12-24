'use server'

import type {
  CreateCustomerBody,
  CreateEquipmentBody,
  CreateOrderBody,
  OrderAction,
  UpdateOrderBody,
  UpdateQuoteItemsBody,
} from '@ofix/shared'
import { answer } from '@/shared/actions/answer'
import * as api from './api'

/** The API checks everything again: the role, the step of the order and each value. */

export async function moveOrder(id: string, action: OrderAction, reason?: string) {
  return answer(await api.moveOrder(id, { action, ...(reason ? { payload: { reason } } : {}) }))
}

export async function assignTechnician(id: string, technicianId: string) {
  return answer(await api.assignOrder(id, technicianId))
}

export async function changeOrder(id: string, changes: UpdateOrderBody) {
  return answer(await api.changeOrder(id, changes))
}

/** The technician writes it. The next step then becomes the quote. */
export async function saveDiagnosis(id: string, technicalDiagnosis: string) {
  return answer(await api.changeOrder(id, { technicalDiagnosis }))
}

export async function startQuote(orderId: string) {
  return answer(await api.startQuote(orderId))
}

export async function saveQuote(quoteId: string, body: UpdateQuoteItemsBody) {
  return answer(await api.priceQuote(quoteId, body))
}

/** Saves what is on the screen and only then sends, so the customer never gets an old price. */
export async function sendQuote(quoteId: string, body: UpdateQuoteItemsBody) {
  const saved = await api.priceQuote(quoteId, body)
  return answer(saved.ok ? await api.sendQuote(quoteId) : saved)
}

export async function returnUnderWarranty(id: string, reportedIssue: string) {
  return answer(await api.returnOrder(id, reportedIssue || undefined), (order) => order.id)
}

export async function openOrder(body: CreateOrderBody) {
  return answer(await api.openOrder(body), ({ id, code }) => ({ id, code }))
}

export async function findCustomers(search: string) {
  const found = await api.searchCustomers(search)
  return found.ok ? found.data.data : []
}

export async function readEquipments(customerId: string) {
  const customer = await api.readCustomer(customerId)
  return customer.ok ? customer.data.equipments : []
}

export async function addCustomer(body: CreateCustomerBody) {
  return answer(await api.addCustomer(body), (customer) => customer)
}

export async function addEquipment(customerId: string, body: CreateEquipmentBody) {
  return answer(await api.addEquipment(customerId, body), (equipment) => equipment)
}
