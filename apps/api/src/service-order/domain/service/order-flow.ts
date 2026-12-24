import { canTransition, OrderAction, QuoteStatus } from '@ofix/shared'
import type { Clock } from '../../../shared/domain/clock.js'
import { Refusal } from '../../../shared/domain/refusal.js'
import type { Author, Quote, ServiceOrder, StatusChange } from '../entity/service-order.js'
import type { OrderDetail, OrderRepository } from '../repository/order.repository.js'
import type { QuoteRepository } from '../repository/quote.repository.js'
import type { QuoteValidity } from './quote-validity.js'

const DAY_MS = 24 * 60 * 60 * 1000
const LINK_DAYS = 7
const WARRANTY_DAYS = 90

interface Request {
  author: Author
  reason?: string | undefined
}

interface Step {
  quote: Quote | null
  now: Date
  reason: string | undefined
}

/** What each action writes besides the new status. */
const EFFECTS: Partial<
  Record<OrderAction, (step: Step, newToken: () => string) => Pick<StatusChange, 'order' | 'quote'>>
> = {
  // RN-03: the link is born when the quote is sent, and lasts 7 days.
  SEND_QUOTE: ({ quote, now }, newToken) => ({
    quote: {
      id: open(quote).id,
      status: QuoteStatus.SENT,
      publicToken: newToken(),
      tokenExpiresAt: new Date(now.getTime() + LINK_DAYS * DAY_MS),
    },
  }),
  APPROVE_QUOTE: ({ quote, now }) => ({
    quote: { id: waiting(quote).id, status: QuoteStatus.APPROVED, approvedAt: now },
  }),
  REJECT_QUOTE: ({ quote, now, reason = '' }) => ({
    quote: {
      id: waiting(quote).id,
      status: QuoteStatus.REJECTED,
      rejectedAt: now,
      rejectionReason: reason,
    },
  }),
  // RN-06: delivering starts 90 days of warranty.
  DELIVER: ({ now }) => ({
    order: { deliveredAt: now, warrantyUntil: new Date(now.getTime() + WARRANTY_DAYS * DAY_MS) },
  }),
  CANCEL: ({ reason = '' }) => ({ order: { canceledReason: reason } }),
}

function open(quote: Quote | null): Quote {
  if (!quote) throw new Refusal('DRAFT_QUOTE_REQUIRED')
  return quote
}

/** RN-04: only a sent and valid quote can be answered. */
function waiting(quote: Quote | null): Quote {
  if (quote?.status !== QuoteStatus.SENT) throw new Refusal('NO_SENT_QUOTE')
  return quote
}

const DECISIONS: ReadonlySet<OrderAction> = new Set([
  OrderAction.APPROVE_QUOTE,
  OrderAction.REJECT_QUOTE,
])

/** The single door for a change of status (ADR-006), for the team and for the customer. */
export class OrderFlow {
  constructor(
    private readonly orders: OrderRepository,
    private readonly quotes: QuoteRepository,
    private readonly validity: QuoteValidity,
    private readonly clock: Clock,
    private readonly newToken: () => string,
  ) {}

  async apply(order: ServiceOrder, action: OrderAction, request: Request): Promise<OrderDetail> {
    const { author, reason } = request
    const latest = await this.quotes.latest(order.id)
    const quote = latest && (await this.validity.settle(latest))
    const check = canTransition(order.status, action, {
      hasAssignedTechnician: order.assignedTechnicianId !== null,
      technicalDiagnosis: order.technicalDiagnosis,
      activeQuote: quote,
      reason,
    })
    if (!check.ok) throw new Refusal(check.code)

    const effects = EFFECTS[action]?.({ quote, now: this.clock.now(), reason }, this.newToken)
    const method = author.type === 'CUSTOMER' ? 'public_token' : 'in_person'
    const saved = await this.orders.changeStatus({
      ...effects,
      orderId: order.id,
      from: order.status,
      to: check.nextStatus,
      action,
      event: {
        author,
        type: 'STATUS_CHANGED',
        fromStatus: order.status,
        toStatus: check.nextStatus,
        metadata: {
          action,
          ...(reason ? { reason } : {}),
          ...(DECISIONS.has(action) ? { method } : {}),
        },
      },
    })
    if (!saved) throw new Refusal('ORDER_CHANGED')
    return this.orders.detail(order.id)
  }
}
