import type { PublicQuoteResponse } from '@ofix/shared'
import type { NewEvent, Quote, QuoteItem, ServiceOrder } from '../entity/service-order.js'

export type QuoteWithItems = Quote & { items: (QuoteItem & { id: string })[] }

export interface QuoteRepository {
  latest(orderId: string): Promise<Quote | null>
  find(id: string): Promise<Quote | null>
  /** Refuses with ACTIVE_QUOTE_EXISTS when another draft was saved first. */
  add(
    orderId: string,
    version: number,
    items: QuoteItem[],
    event: NewEvent,
  ): Promise<QuoteWithItems>
  /** Null when the quote stopped being a draft. */
  replaceItems(id: string, items: QuoteItem[], totalCents: number): Promise<QuoteWithItems | null>
  itemsOf(id: string): Promise<QuoteItem[]>
  /** Labor of the quote that was approved in this order. */
  approvedLabor(orderId: string): Promise<QuoteItem[]>
}

/** Reached by the public link and by the nightly sweep, where there is no signed person. */
export interface PublicQuoteRepository {
  findByToken(token: string): Promise<{ quote: Quote; order: ServiceOrder } | null>
  isLatest(quote: Quote): Promise<boolean>
  view(quote: Quote): Promise<PublicQuoteResponse>
  overdue(now: Date): Promise<Quote[]>
  expire(quotes: Quote[]): Promise<void>
  /** Runs the work as the company that owns the quote. */
  inCompanyOf<T>(quote: Quote, work: () => Promise<T>): Promise<T>
}
