import { Global, Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'
import { Calendar } from '../domain/calendar.js'
import { Database } from './database/database.js'
import { readEnvironment } from './environment.js'
import { HealthController } from './http/health.controller.js'
import { SystemClock } from './system-clock.js'

const ACCESS_MINUTES = 15

@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: readEnvironment().JWT_SECRET,
        signOptions: { expiresIn: ACCESS_MINUTES * 60 },
      }),
    }),
  ],
  controllers: [HealthController],
  providers: [
    SystemClock,
    { provide: Database, useFactory: () => new Database(readEnvironment().DATABASE_URL) },
    { provide: Calendar, useFactory: () => new Calendar(readEnvironment().SHOP_TIMEZONE) },
  ],
  exports: [JwtModule, SystemClock, Database, Calendar],
})
export class SharedModule {}
