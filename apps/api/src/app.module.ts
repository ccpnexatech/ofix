import { Module } from '@nestjs/common'
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core'
import { ScheduleModule } from '@nestjs/schedule'
import { ThrottlerModule } from '@nestjs/throttler'
import { BranchModule } from './branch/branch.module.js'
import { CustomerModule } from './customer/customer.module.js'
import { IdentityModule } from './identity/identity.module.js'
import { InsightsModule } from './insights/insights.module.js'
import { ServiceOrderModule } from './service-order/service-order.module.js'
import { readEnvironment } from './shared/infrastructure/environment.js'
import { AccessGuard } from './shared/infrastructure/http/access.guard.js'
import { CompanyInterceptor } from './shared/infrastructure/http/company.interceptor.js'
import { ErrorFilter } from './shared/infrastructure/http/error.filter.js'
import { RateGuard } from './shared/infrastructure/http/rate.guard.js'
import { SharedModule } from './shared/infrastructure/shared.module.js'

@Module({
  imports: [
    ThrottlerModule.forRootAsync({
      useFactory: () => ({
        throttlers: [{ ttl: 60_000, limit: 300 }],
        skipIf: () => readEnvironment().THROTTLE_DISABLED,
      }),
    }),
    ScheduleModule.forRoot(),
    SharedModule,
    IdentityModule,
    CustomerModule,
    BranchModule,
    ServiceOrderModule,
    InsightsModule,
  ],
  providers: [
    // In this order: who is calling, and then how much they have called.
    { provide: APP_GUARD, useClass: AccessGuard },
    { provide: APP_GUARD, useClass: RateGuard },
    { provide: APP_INTERCEPTOR, useClass: CompanyInterceptor },
    { provide: APP_FILTER, useClass: ErrorFilter },
  ],
})
export class AppModule {}
