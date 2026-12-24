import { OrderStatus } from './enums.js'
import type { UpdateOrderBody } from './schemas/orders.js'

const CLOSED: ReadonlySet<OrderStatus> = new Set([OrderStatus.DELIVERED, OrderStatus.CANCELED])
export const isClosed = (status: OrderStatus): boolean => CLOSED.has(status)

const BEFORE_QUOTE: ReadonlySet<OrderStatus> = new Set([
  OrderStatus.RECEIVED,
  OrderStatus.IN_DIAGNOSIS,
])

/**
 * The issue and the diagnosis are what the customer approved, so they freeze when the quote is sent.
 * Priority and date change until the order closes.
 */
export function canEditField(field: keyof UpdateOrderBody, status: OrderStatus): boolean {
  const frozen = field === 'reportedIssue' || field === 'technicalDiagnosis'
  return frozen ? BEFORE_QUOTE.has(status) : !isClosed(status)
}

const QUOTABLE: ReadonlySet<OrderStatus> = new Set([
  ...BEFORE_QUOTE,
  OrderStatus.QUOTE_SENT,
  OrderStatus.REJECTED,
])

/** Steps in which a new version of the quote may be prepared. */
export const canQuote = (status: OrderStatus): boolean => QUOTABLE.has(status)
