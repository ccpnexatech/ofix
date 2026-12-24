import { OrderAction, type PublicQuoteResponse, QuoteStatus } from '@ofix/shared'
import { Refusal } from '../../../shared/domain/refusal.js'
import type { PublicQuoteRepository } from '../repository/quote.repository.js'
import type { OrderFlow } from '../service/order-flow.js'
import type { QuoteValidity } from '../service/quote-validity.js'

/** ADR-005: the customer has no login. The token of the link is the key. */
export class AnswerPublicQuote {
  constructor(
    private readonly quotes: PublicQuoteRepository,
    private readonly validity: QuoteValidity,
    private readonly flow: OrderFlow,
  ) {}

  async view(token: string): Promise<PublicQuoteResponse> {
    const { quote } = await this.open(token)
    return this.quotes.view(quote)
  }

  approve(token: string) {
    return this.answer(token, OrderAction.APPROVE_QUOTE)
  }

  reject(token: string, reason: string) {
    return this.answer(token, OrderAction.REJECT_QUOTE, reason)
  }

  private async answer(token: string, action: OrderAction, reason?: string) {
    const { quote, order } = await this.open(token)
    if (quote.status !== QuoteStatus.SENT) throw new Refusal('QUOTE_ALREADY_DECIDED')
    if (!(await this.quotes.isLatest(quote))) throw new Refusal('QUOTE_SUPERSEDED')
    const author = { type: 'CUSTOMER', id: null } as const
    const { status } = await this.quotes.inCompanyOf(quote, () =>
      this.flow.apply(order, action, { author, reason }),
    )
    return { orderStatus: status }
  }

  /** A draft was never shared, so its link answers the same as one that does not exist. */
  private async open(token: string) {
    const found = await this.quotes.findByToken(token)
    if (!found || found.quote.status === QuoteStatus.DRAFT) throw new Refusal('QUOTE_NOT_FOUND')
    const quote = await this.validity.settle(found.quote)
    if (quote.status === QuoteStatus.EXPIRED) throw new Refusal('QUOTE_EXPIRED')
    return { quote, order: found.order }
  }
}
