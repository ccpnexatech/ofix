import type { OrderStatus, OrdersByStatus, Priority } from '@ofix/shared'
import type { OrderScope } from '../../../shared/domain/person.js'

export interface Delivery {
  createdAt: Date
  deliveredAt: Date
  /** Total of the approved quote. Zero when the order was delivered without one. */
  revenueCents: number
}

export interface NumbersRepository {
  countOpen(scope: OrderScope): Promise<number>
  /** Open orders whose promised date has passed. */
  countOverdue(scope: OrderScope, now: Date): Promise<number>
  deliveries(scope: OrderScope, from: Date, to: Date): Promise<Delivery[]>
  answers(scope: OrderScope, from: Date, to: Date): Promise<{ approved: number; rejected: number }>
  byStatus(scope: OrderScope): Promise<OrdersByStatus>
  activeBranches(): Promise<{ id: string; name: string }[]>
}

export interface OrderNote {
  code: string
  status: OrderStatus
  priority: Priority
  customer: string
  equipment: string
  branch: string
  technician: string | null
  promisedAt: Date | null
}

export interface CustomerNote {
  name: string
  phone: string
  email: string | null
  orders: { code: string; status: OrderStatus }[]
}

/** What Fia may look up. Read only, and always inside what the person can already see. */
export interface NotesRepository {
  order(scope: OrderScope, code: string): Promise<OrderNote | null>
  orders(
    scope: OrderScope,
    filter: { status?: OrderStatus; priority?: Priority },
  ): Promise<OrderNote[]>
  overdue(scope: OrderScope, now: Date): Promise<OrderNote[]>
  customers(scope: OrderScope, name: string): Promise<CustomerNote[]>
}
