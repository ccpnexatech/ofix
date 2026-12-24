import { Body, Controller, Get, HttpCode, Inject, Param, Patch, Post } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'
import {
  type PublicRejectBody,
  publicRejectBodySchema,
  type UpdateQuoteItemsBody,
  updateQuoteItemsBodySchema,
} from '@ofix/shared'
import type { Person } from '../../../shared/domain/person.js'
import { Allow, Me, Public } from '../../../shared/infrastructure/http/access.js'
import { IdPipe, ZodPipe } from '../../../shared/infrastructure/http/zod.pipe.js'
import { AnswerPublicQuote } from '../../domain/use-case/answer-public-quote.js'
import { ChangeStatus } from '../../domain/use-case/change-status.js'
import { PrepareQuote } from '../../domain/use-case/prepare-quote.js'

/** The administrator or the technician of the order, checked in the use case. */
@Controller()
export class QuoteController {
  constructor(
    @Inject(PrepareQuote) private readonly prepareQuote: PrepareQuote,
    @Inject(ChangeStatus) private readonly changeStatus: ChangeStatus,
  ) {}

  @Allow('ADMIN', 'TECHNICIAN')
  @Post('orders/:id/quotes')
  start(@Param('id', new IdPipe()) id: string, @Me() person: Person) {
    return this.prepareQuote.start(id, person)
  }

  @Allow('ADMIN', 'TECHNICIAN')
  @Patch('quotes/:id')
  price(
    @Param('id', new IdPipe()) id: string,
    @Body(new ZodPipe(updateQuoteItemsBodySchema)) body: UpdateQuoteItemsBody,
    @Me() person: Person,
  ) {
    return this.prepareQuote.price(id, body, person)
  }

  @Allow('ADMIN', 'TECHNICIAN')
  @Post('quotes/:id/send')
  send(@Param('id', new IdPipe()) id: string, @Me() person: Person) {
    return this.changeStatus.sendQuote(id, person)
  }
}

@Public()
@Throttle({ default: { limit: 20, ttl: 60_000 } })
@Controller('public/quotes/:token')
export class PublicQuoteController {
  constructor(@Inject(AnswerPublicQuote) private readonly quotes: AnswerPublicQuote) {}

  @Get()
  show(@Param('token') token: string) {
    return this.quotes.view(token)
  }

  @Post('approve')
  @HttpCode(200)
  approve(@Param('token') token: string) {
    return this.quotes.approve(token)
  }

  @Post('reject')
  @HttpCode(200)
  reject(
    @Param('token') token: string,
    @Body(new ZodPipe(publicRejectBodySchema)) { reason }: PublicRejectBody,
  ) {
    return this.quotes.reject(token, reason)
  }
}
