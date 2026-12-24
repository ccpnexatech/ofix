import { z } from 'zod'

import { OrderStatus, Priority } from '../enums.js'
import { OrderAction } from '../order-state-machine.js'
import { paginationQuerySchema } from './pagination.js'

export const createOrderBodySchema = z.object({
  branchId: z.uuid(),
  customerId: z.uuid(),
  equipmentId: z.uuid(),
  reportedIssue: z.string().trim().min(5, 'issue'),
  priority: z.enum(Priority).default(Priority.NORMAL),
  promisedAt: z.coerce.date().optional(),
})
export type CreateOrderBody = z.infer<typeof createOrderBodySchema>

/** Editable fields; which ones apply in each status is enforced by the service. */
export const updateOrderBodySchema = z
  .object({
    reportedIssue: z.string().trim().min(5),
    technicalDiagnosis: z.string().trim().min(1).nullable(),
    priority: z.enum(Priority),
    promisedAt: z.coerce.date().nullable(),
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'nothing')
export type UpdateOrderBody = z.infer<typeof updateOrderBodySchema>

export const listOrdersQuerySchema = paginationQuerySchema.extend({
  /** One or more, separated by commas: RECEIVED,IN_DIAGNOSIS */
  status: z
    .string()
    .transform((value) => value.split(','))
    .pipe(z.array(z.enum(OrderStatus)))
    .optional(),
  /** Only open orders whose promised date has passed. */
  overdue: z.stringbool().optional(),
  branchId: z.uuid().optional(),
  technicianId: z.uuid().optional(),
  priority: z.enum(Priority).optional(),
  /** Searches order code, customer name and equipment brand/model (spec 005). */
  search: z.string().trim().min(1).optional(),
})
export type ListOrdersQuery = z.infer<typeof listOrdersQuerySchema>

export const assignTechnicianBodySchema = z.object({
  technicianId: z.uuid(),
})
export type AssignTechnicianBody = z.infer<typeof assignTechnicianBodySchema>

/**
 * Single transition endpoint (ADR-006). Payload contents per action (reason
 * minimums etc.) are validated by the state machine preconditions, so the
 * error carries the RN code.
 */
export const transitionBodySchema = z.object({
  action: z.enum(OrderAction),
  payload: z
    .object({
      reason: z.string().trim().optional(),
    })
    .optional(),
})
export type TransitionBody = z.infer<typeof transitionBodySchema>

/** POST /orders/:id/warranty-reopen: what brought the device back, when the customer says it. */
export const reopenWarrantyBodySchema = z
  .object({ reportedIssue: z.string().trim().min(5, 'issue').optional() })
  .prefault({})
export type ReopenWarrantyBody = z.output<typeof reopenWarrantyBodySchema>
