'use server'

import type { CreateCustomerBody, CreateEquipmentBody } from '@ofix/shared'
import { answer } from '@/shared/actions/answer'
import * as api from './api'

/** Without an id it is new. */
export async function saveCustomer(id: string | null, body: CreateCustomerBody) {
  const result = id ? api.changeCustomer(id, body) : api.addCustomer(body)
  return answer(await result, (customer) => customer.id)
}

export async function saveEquipment(
  customerId: string,
  id: string | null,
  body: CreateEquipmentBody,
) {
  const result = id ? api.changeEquipment(id, body) : api.addEquipment(customerId, body)
  return answer(await result)
}
