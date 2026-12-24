import { z } from 'zod'
import { ActorType, ItemKind, OrderStatus, Priority, QuoteStatus, Role } from '../enums.js'

/** What the API answers. The website validates every answer with these. */
const named = z.object({ id: z.uuid(), name: z.string() })
const instant = z.iso.datetime()

export const paginated = <Row extends z.ZodType>(row: Row) =>
  z.object({
    data: z.array(row),
    meta: z.object({
      page: z.number(),
      perPage: z.number(),
      total: z.number(),
      totalPages: z.number(),
    }),
  })

const equipmentName = z.object({
  id: z.uuid(),
  type: z.string(),
  brand: z.string(),
  model: z.string(),
})

export const orderRowSchema = z.object({
  id: z.uuid(),
  code: z.string(),
  status: z.enum(OrderStatus),
  priority: z.enum(Priority),
  reportedIssue: z.string(),
  promisedAt: instant.nullable(),
  createdAt: instant,
  deliveredAt: instant.nullable(),
  customer: named.extend({ phone: z.string() }),
  equipment: equipmentName,
  branch: named,
  assignedTechnician: named.nullable(),
})
export type OrderRowView = z.output<typeof orderRowSchema>

export const quoteViewSchema = z.object({
  id: z.uuid(),
  version: z.number(),
  status: z.enum(QuoteStatus),
  publicToken: z.string(),
  tokenExpiresAt: instant.nullable(),
  rejectionReason: z.string().nullable(),
  totalCents: z.number(),
  items: z.array(
    z.object({
      id: z.uuid(),
      kind: z.enum(ItemKind),
      description: z.string(),
      quantity: z.number(),
      unitPriceCents: z.number(),
      subtotalCents: z.number(),
    }),
  ),
})
export type QuoteView = z.output<typeof quoteViewSchema>

const linkedOrder = z.object({ id: z.uuid(), code: z.string() })

export const orderDetailSchema = orderRowSchema.extend({
  technicalDiagnosis: z.string().nullable(),
  warrantyUntil: instant.nullable(),
  canceledReason: z.string().nullable(),
  warrantyParent: linkedOrder.nullable(),
  warrantyChildren: z.array(linkedOrder),
  quotes: z.array(quoteViewSchema),
})
export type OrderDetailView = z.output<typeof orderDetailSchema>

export const orderEventSchema = z.object({
  id: z.uuid(),
  type: z.string(),
  actorType: z.enum(ActorType),
  actorName: z.string().nullable(),
  toStatus: z.enum(OrderStatus).nullable(),
  metadata: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).nullable(),
  createdAt: instant,
})
export type OrderEventView = z.output<typeof orderEventSchema>

export const customerViewSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  phone: z.string(),
  email: z.string().nullable(),
  document: z.string().nullable(),
  address: z.string().nullable(),
  notes: z.string().nullable(),
  createdAt: instant,
})
export type CustomerView = z.output<typeof customerViewSchema>

export const equipmentViewSchema = equipmentName.extend({
  serialNumber: z.string().nullable(),
  notes: z.string().nullable(),
})
export type EquipmentView = z.output<typeof equipmentViewSchema>

export const customerDetailSchema = customerViewSchema.extend({
  equipments: z.array(equipmentViewSchema),
})
export type CustomerDetailView = z.output<typeof customerDetailSchema>

export const memberViewSchema = named.extend({
  email: z.string(),
  role: z.enum(Role),
  branchId: z.uuid().nullable(),
  isActive: z.boolean(),
  branch: named.nullable(),
})
export type MemberView = z.output<typeof memberViewSchema>
