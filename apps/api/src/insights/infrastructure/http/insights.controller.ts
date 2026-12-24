import {
  Body,
  Controller,
  Get,
  Headers,
  Inject,
  Logger,
  Post,
  Query,
  Res,
} from '@nestjs/common'
import {
  type AssistantChatBody,
  type AssistantStreamEvent,
  assistantChatBodySchema,
  type DashboardInsightsBody,
  type DashboardQuery,
  dashboardInsightsBodySchema,
  dashboardQuerySchema,
  pickLocaleFromHeader,
  type RevenueByMonthQuery,
  revenueByMonthQuerySchema,
} from '@ofix/shared'
import type { Response } from 'express'
import type { Person } from '../../../shared/domain/person.js'
import { Allow, Everyone, Me } from '../../../shared/infrastructure/http/access.js'
import { ZodPipe } from '../../../shared/infrastructure/http/zod.pipe.js'
import { AskFia } from '../../domain/use-case/ask-fia.js'
import { ReadNumbers } from '../../domain/use-case/read-numbers.js'

@Controller('dashboard')
export class DashboardController {
  constructor(@Inject(ReadNumbers) private readonly numbers: ReadNumbers) {}

  @Everyone()
  @Get('summary')
  summary(@Query(new ZodPipe(dashboardQuerySchema)) query: DashboardQuery, @Me() person: Person) {
    return this.numbers.summary(person, query)
  }

  @Everyone()
  @Get('orders-by-status')
  byStatus(@Query(new ZodPipe(dashboardQuerySchema)) query: DashboardQuery, @Me() person: Person) {
    return this.numbers.byStatus(person, query.branchId)
  }

  @Everyone()
  @Get('revenue-by-month')
  revenueByMonth(
    @Query(new ZodPipe(revenueByMonthQuerySchema)) query: RevenueByMonthQuery,
    @Me() person: Person,
  ) {
    return this.numbers.revenueByMonth(person, query)
  }

  @Allow('ADMIN')
  @Get('branches-comparison')
  compareBranches(@Me() person: Person) {
    return this.numbers.compareBranches(person)
  }
}

@Controller('assistant')
export class FiaController {
  private readonly logger = new Logger(FiaController.name)

  constructor(@Inject(AskFia) private readonly fia: AskFia) {}

  /** Server-sent events. A refusal before the first word is still an ordinary JSON answer. */
  @Everyone()
  @Post('chat')
  async chat(
    @Body(new ZodPipe(assistantChatBodySchema)) { messages }: AssistantChatBody,
    @Headers('accept-language') language: string | undefined,
    @Me() person: Person,
    @Res() response: Response,
  ): Promise<void> {
    this.fia.admit(person)
    response.status(200).set({
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'X-Accel-Buffering': 'no',
    })
    response.flushHeaders()
    const tell = (event: AssistantStreamEvent) => {
      response.write(`data: ${JSON.stringify(event)}\n\n`)
    }
    try {
      await this.fia.chat(messages, person, pickLocaleFromHeader(language), tell)
    } catch (error) {
      this.logger.error(error instanceof Error ? error.stack : error)
      tell({ type: 'error', code: 'ASSISTANT_UNAVAILABLE' })
    }
    response.end()
  }

  @Everyone()
  @Post('dashboard-insights')
  insights(
    @Body(new ZodPipe(dashboardInsightsBodySchema)) body: DashboardInsightsBody,
    @Headers('accept-language') language: string | undefined,
    @Me() person: Person,
  ) {
    return this.fia.explain(body, person, pickLocaleFromHeader(language))
  }
}
