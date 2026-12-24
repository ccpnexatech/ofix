import { canRoleExecuteAction, OrderAction, Role, type TransitionBody } from '@ofix/shared'
import type { Person } from '../../../shared/domain/person.js'
import { Refusal } from '../../../shared/domain/refusal.js'
import type { QuoteRepository } from '../repository/quote.repository.js'
import { assertTechnicianOf, type OrderAccess } from '../service/order-access.js'
import type { OrderFlow } from '../service/order-flow.js'

export class ChangeStatus {
  constructor(
    private readonly access: OrderAccess,
    private readonly flow: OrderFlow,
    private readonly quotes: QuoteRepository,
  ) {}

  async execute(orderId: string, { action, payload }: TransitionBody, person: Person) {
    const order = await this.access.open(orderId, person)
    const isAssignedTechnician = order.assignedTechnicianId === person.id
    if (!canRoleExecuteAction({ role: person.role, isAssignedTechnician }, action)) {
      if (canRoleExecuteAction({ role: person.role, isAssignedTechnician: true }, action)) {
        throw new Refusal('NOT_ASSIGNED_TO_YOU')
      }
      throw new Refusal('FORBIDDEN')
    }
    return this.flow.apply(order, action, {
      author: { type: 'USER', id: person.id },
      reason: payload?.reason,
    })
  }

  /** Shortcut of the quote screen: sends it and moves the order in one step. */
  async sendQuote(quoteId: string, person: Person) {
    const quote = await this.quotes.find(quoteId)
    if (!quote) throw new Refusal('QUOTE_NOT_FOUND')
    const order = await this.access.open(quote.serviceOrderId, person)
    if (person.role !== Role.ADMIN) assertTechnicianOf(order, person)
    const latest = await this.quotes.latest(quote.serviceOrderId)
    if (latest?.id !== quote.id) throw new Refusal('ONLY_LATEST_QUOTE')
    return this.flow.apply(order, OrderAction.SEND_QUOTE, {
      author: { type: 'USER', id: person.id },
    })
  }
}
