import { Logger, type OnApplicationBootstrap } from '@nestjs/common'
import { Cron, CronExpression } from '@nestjs/schedule'
import type { QuoteValidity } from '../domain/service/quote-validity.js'

/** RN-05: at the start and every night. An access before that settles the quote by itself. */
export class QuoteSweep implements OnApplicationBootstrap {
  private readonly logger = new Logger(QuoteSweep.name)

  constructor(private readonly validity: QuoteValidity) {}

  onApplicationBootstrap(): Promise<void> {
    return this.nightly()
  }

  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async nightly(): Promise<void> {
    const expired = await this.validity.sweep()
    if (expired > 0) this.logger.log(`${expired} quote(s) expired`)
  }
}
