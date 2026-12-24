import { z } from 'zod'

import { paginationQuerySchema } from './pagination.js'

/** HTML forms submit empty strings; an empty optional e-mail means absent. */
const optionalEmail = z
  .email('email')
  .toLowerCase()
  .optional()
  .or(z.literal('').transform(() => undefined))

export const createCustomerBodySchema = z.object({
  name: z.string().trim().min(2, 'name'),
  phone: z.string().trim().min(8, 'phone'),
  email: optionalEmail,
  document: z.string().trim().optional(),
  address: z.string().trim().optional(),
  notes: z.string().trim().optional(),
})
export type CreateCustomerBody = z.infer<typeof createCustomerBodySchema>

export const updateCustomerBodySchema = createCustomerBodySchema.partial()
export type UpdateCustomerBody = z.infer<typeof updateCustomerBodySchema>

export const listCustomersQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().min(1).optional(),
})
export type ListCustomersQuery = z.infer<typeof listCustomersQuerySchema>

export const createEquipmentBodySchema = z.object({
  type: z.string().trim().min(2, 'deviceType'),
  brand: z.string().trim().min(1, 'brand'),
  model: z.string().trim().min(1, 'model'),
  serialNumber: z.string().trim().optional(),
  notes: z.string().trim().optional(),
})
export type CreateEquipmentBody = z.infer<typeof createEquipmentBodySchema>

export const updateEquipmentBodySchema = createEquipmentBodySchema.partial()
export type UpdateEquipmentBody = z.infer<typeof updateEquipmentBodySchema>
