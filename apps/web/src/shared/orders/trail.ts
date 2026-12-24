import type { OrderStatus } from '@ofix/shared'
import type { Tone } from '../ui/status'

/** The path every device goes through. The same line is in the list, in the order and in the customer's link. */
export const STAGES = ['arrival', 'diagnosis', 'quote', 'repair', 'delivery'] as const
export type Stage = (typeof STAGES)[number]

interface Position {
  /** How many stages are finished. */
  done: number
  tone: Tone
}

export const POSITION: Record<OrderStatus, Position> = {
  RECEIVED: { done: 0, tone: 'quiet' },
  IN_DIAGNOSIS: { done: 1, tone: 'quiet' },
  QUOTE_SENT: { done: 2, tone: 'waiting' },
  REJECTED: { done: 2, tone: 'bad' },
  APPROVED: { done: 3, tone: 'good' },
  IN_REPAIR: { done: 3, tone: 'quiet' },
  READY: { done: 4, tone: 'good' },
  DELIVERED: { done: 5, tone: 'good' },
  CANCELED: { done: 0, tone: 'quiet' },
}

/** The tabs of the list. Each one is a question somebody at the shop asks. */
export const GROUPS = {
  bench: ['RECEIVED', 'IN_DIAGNOSIS', 'APPROVED', 'IN_REPAIR'],
  customer: ['QUOTE_SENT', 'REJECTED'],
  ready: ['READY'],
  closed: ['DELIVERED', 'CANCELED'],
} as const satisfies Record<string, readonly OrderStatus[]>
export type Group = keyof typeof GROUPS

export const isLate = (order: { status: OrderStatus; promisedAt: string | null }, now: Date) =>
  order.promisedAt !== null &&
  new Date(order.promisedAt) < now &&
  order.status !== 'DELIVERED' &&
  order.status !== 'CANCELED'
