import { randomUUID } from 'node:crypto'
import { Module } from '@nestjs/common'
import { Calendar } from '../shared/domain/calendar.js'
import { Database } from '../shared/infrastructure/database/database.js'
import { SystemClock } from '../shared/infrastructure/system-clock.js'
import { OrderAccess } from './domain/service/order-access.js'
import { OrderFlow } from './domain/service/order-flow.js'
import { QuoteValidity } from './domain/service/quote-validity.js'
import { AnswerPublicQuote } from './domain/use-case/answer-public-quote.js'
import { AssignTechnician } from './domain/use-case/assign-technician.js'
import { ChangeStatus } from './domain/use-case/change-status.js'
import { OpenOrder } from './domain/use-case/open-order.js'
import { PrepareQuote } from './domain/use-case/prepare-quote.js'
import { ReadOrders } from './domain/use-case/read-orders.js'
import { ReopenWarranty } from './domain/use-case/reopen-warranty.js'
import { UpdateOrder } from './domain/use-case/update-order.js'
import { OrderController } from './infrastructure/http/order.controller.js'
import { PublicQuoteController, QuoteController } from './infrastructure/http/quote.controller.js'
import { QuoteSweep } from './infrastructure/quote-sweep.js'
import { OrderRepositoryPrisma } from './infrastructure/repository/order.repository.prisma.js'
import {
  PublicQuoteRepositoryPrisma,
  QuoteRepositoryPrisma,
} from './infrastructure/repository/quote.repository.prisma.js'
import { RegistryPrisma } from './infrastructure/repository/registry.prisma.js'

/** Everything the module needs, built once and by hand. The use cases do not know Nest. */
class Parts {
  readonly orders
  readonly registry
  readonly quotes
  readonly publicQuotes
  readonly access
  readonly validity
  readonly flow

  constructor(
    database: Database,
    calendar: Calendar,
    readonly clock: SystemClock,
  ) {
    this.orders = new OrderRepositoryPrisma(database, calendar, clock)
    this.registry = new RegistryPrisma(database)
    this.quotes = new QuoteRepositoryPrisma(database)
    this.publicQuotes = new PublicQuoteRepositoryPrisma(database)
    this.access = new OrderAccess(this.orders)
    this.validity = new QuoteValidity(this.publicQuotes, clock)
    this.flow = new OrderFlow(this.orders, this.quotes, this.validity, clock, randomUUID)
  }
}

const build = <T>(provide: new (...args: never[]) => T, useFactory: (parts: Parts) => T) => ({
  provide,
  useFactory,
  inject: [Parts],
})

@Module({
  controllers: [OrderController, QuoteController, PublicQuoteController],
  providers: [
    {
      provide: Parts,
      useFactory: (database: Database, calendar: Calendar, clock: SystemClock) =>
        new Parts(database, calendar, clock),
      inject: [Database, Calendar, SystemClock],
    },
    build(ReadOrders, (p) => new ReadOrders(p.orders, p.registry, p.access)),
    build(OpenOrder, (p) => new OpenOrder(p.orders, p.registry)),
    build(UpdateOrder, (p) => new UpdateOrder(p.orders, p.access)),
    build(AssignTechnician, (p) => new AssignTechnician(p.orders, p.registry, p.access)),
    build(ChangeStatus, (p) => new ChangeStatus(p.access, p.flow, p.quotes)),
    build(ReopenWarranty, (p) => new ReopenWarranty(p.orders, p.access, p.clock)),
    build(PrepareQuote, (p) => new PrepareQuote(p.quotes, p.access, p.validity)),
    build(AnswerPublicQuote, (p) => new AnswerPublicQuote(p.publicQuotes, p.validity, p.flow)),
    build(QuoteSweep, (p) => new QuoteSweep(p.validity)),
  ],
})
export class ServiceOrderModule {}
