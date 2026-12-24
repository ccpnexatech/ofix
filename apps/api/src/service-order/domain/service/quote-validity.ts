import { QuoteStatus } from '@ofix/shared'
import type { Clock } from '../../../shared/domain/clock.js'
import type { Quote } from '../entity/service-order.js'
import type { PublicQuoteRepository } from '../repository/quote.repository.js'

/** RN-05: a sent quote past its date is an expired quote, even before the nightly sweep. */
export class QuoteValidity {
  constructor(
    private readonly quotes: PublicQuoteRepository,
    private readonly clock: Clock,
  ) {}

  async settle(quote: Quote): Promise<Quote> {
    const { status, tokenExpiresAt } = quote
    const overdue = tokenExpiresAt !== null && tokenExpiresAt < this.clock.now()
    if (status !== QuoteStatus.SENT || !overdue) return quote
    await this.quotes.expire([quote])
    return { ...quote, status: QuoteStatus.EXPIRED }
  }

  async sweep(): Promise<number> {
    const overdue = await this.quotes.overdue(this.clock.now())
    if (overdue.length > 0) await this.quotes.expire(overdue)
    return overdue.length
  }
}
