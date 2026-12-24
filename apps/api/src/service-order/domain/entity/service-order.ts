import type { ItemKind, OrderAction, OrderStatus, Priority, QuoteStatus } from '@ofix/shared'

export interface ServiceOrder {
  id: string
  companyId: string
  code: string
  branchId: string
  customerId: string
  equipmentId: string
  status: OrderStatus
  priority: Priority
  technicalDiagnosis: string | null
  assignedTechnicianId: string | null
  warrantyParentId: string | null
  warrantyUntil: Date | null
}

export interface Quote {
  id: string
  companyId: string
  serviceOrderId: string
  version: number
  status: QuoteStatus
  tokenExpiresAt: Date | null
  itemCount: number
  totalCents: number
}

export interface QuoteItem {
  kind: ItemKind
  description: string
  quantity: number
  unitPriceCents: number
  subtotalCents: number
}

/** Who did it: a person of the team, the customer by the public link, or the system itself. */
export type Author =
  { type: 'USER'; id: string } | { type: 'CUSTOMER'; id: null } | { type: 'SYSTEM'; id: null }

export type EventType =
  | 'ORDER_CREATED'
  | 'STATUS_CHANGED'
  | 'TECHNICIAN_ASSIGNED'
  | 'QUOTE_VERSION_CREATED'
  | 'QUOTE_EXPIRED'
  | 'WARRANTY_REOPENED'

/** One line of the audit trail. It is saved with the change it describes, or neither is (RN-09). */
export interface NewEvent {
  author: Author
  type: EventType
  fromStatus?: OrderStatus
  toStatus?: OrderStatus
  metadata?: Record<string, string | number>
}

/** What a transition writes. The order only changes if it is still in "from". */
export interface StatusChange {
  orderId: string
  from: OrderStatus
  to: OrderStatus
  action: OrderAction
  order?: { deliveredAt?: Date; warrantyUntil?: Date; canceledReason?: string }
  quote?: {
    id: string
    status: QuoteStatus
    publicToken?: string
    tokenExpiresAt?: Date
    approvedAt?: Date
    rejectedAt?: Date
    rejectionReason?: string
  }
  event: NewEvent
}
