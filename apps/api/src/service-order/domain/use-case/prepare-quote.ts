import {
  calculateQuoteTotals,
  canQuote,
  ItemKind,
  QuoteStatus,
  type UpdateQuoteItemsBody,
} from '@ofix/shared'
import type { Person } from '../../../shared/domain/person.js'
import { Refusal } from '../../../shared/domain/refusal.js'
import type { QuoteItem, ServiceOrder } from '../entity/service-order.js'
import type { QuoteRepository } from '../repository/quote.repository.js'
import type { OrderAccess } from '../service/order-access.js'
import type { QuoteValidity } from '../service/quote-validity.js'

const OPEN: ReadonlySet<QuoteStatus> = new Set([QuoteStatus.DRAFT, QuoteStatus.SENT])

export class PrepareQuote {
  constructor(
    private readonly quotes: QuoteRepository,
    private readonly access: OrderAccess,
    private readonly validity: QuoteValidity,
  ) {}

  /** A new version, only when no other is open. An expired one no longer counts (RN-05). */
  async start(orderId: string, person: Person) {
    const order = await this.access.openToQuote(orderId, person)
    if (!canQuote(order.status)) throw new Refusal('ORDER_NOT_QUOTABLE')
    const found = await this.quotes.latest(orderId)
    const latest = found && (await this.validity.settle(found))
    if (latest && OPEN.has(latest.status)) throw new Refusal('ACTIVE_QUOTE_EXISTS')
    const version = (latest?.version ?? 0) + 1
    // Whoever adjusts a refused quote starts from it, and not from an empty page.
    const items = latest ? await this.quotes.itemsOf(latest.id) : await this.warrantyLabor(order)
    return this.quotes.add(orderId, version, items, {
      author: { type: 'USER', id: person.id },
      type: 'QUOTE_VERSION_CREATED',
      metadata: { version },
    })
  }

  /** Replaces all the items. The total is always calculated here, never received. */
  async price(quoteId: string, { items }: UpdateQuoteItemsBody, person: Person) {
    const quote = await this.quotes.find(quoteId)
    if (!quote) throw new Refusal('QUOTE_NOT_FOUND')
    await this.access.openToQuote(quote.serviceOrderId, person)
    const totals = calculateQuoteTotals(items)
    const saved = await this.quotes.replaceItems(quoteId, totals.items, totals.totalCents)
    if (!saved) throw new Refusal('QUOTE_NOT_EDITABLE')
    return saved
  }

  /** RN-07: the labor of the original comes back at zero, because it is not charged twice. */
  private async warrantyLabor(order: ServiceOrder): Promise<QuoteItem[]> {
    if (order.warrantyParentId === null) return []
    const labor = await this.quotes.approvedLabor(order.warrantyParentId)
    return labor.map(({ description, quantity }) => ({
      kind: ItemKind.LABOR,
      description: `Garantia: ${description}`,
      quantity,
      unitPriceCents: 0,
      subtotalCents: 0,
    }))
  }
}
