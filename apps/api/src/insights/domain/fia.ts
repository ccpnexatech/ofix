import type {
  AssistantStreamEvent,
  ChatMessage,
  DashboardSummary,
  Locale,
  OrderStatus,
  OrdersByStatus,
  Priority,
} from '@ofix/shared'
import type { Person } from '../../shared/domain/person.js'
import type { CustomerNote, OrderNote } from './repository/numbers.repository.js'

/** Everything Fia can look up for this person. Nothing here writes. */
export interface Toolbox {
  order(code: string): Promise<OrderNote | null>
  orders(filter: { status?: OrderStatus; priority?: Priority }): Promise<OrderNote[]>
  overdue(): Promise<OrderNote[]>
  customers(name: string): Promise<CustomerNote[]>
  numbers(): Promise<DashboardSummary>
}

export interface Question {
  messages: ChatMessage[]
  person: Person
  locale: Locale
}

export interface Numbers {
  summary: DashboardSummary
  byStatus: OrdersByStatus
}

export type Tell = (event: AssistantStreamEvent) => void

/** ADR-012: two minds with the same contract, the local one and Claude. */
export interface Mind {
  available(): boolean
  answer(question: Question, tools: Toolbox, tell: Tell): Promise<void>
  /** Three to five sentences about the numbers. Null when it could not write them. */
  explain(numbers: Numbers, locale: Locale): Promise<string[] | null>
}
