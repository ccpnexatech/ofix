import type { INestApplication } from '@nestjs/common'
import { API_PREFIX } from '@ofix/shared'
import helmet from 'helmet'

/** Shared by main.ts and the tests, so both run the same configuration. */
export function configure(app: INestApplication): INestApplication {
  app.use(helmet())
  app.setGlobalPrefix(API_PREFIX)
  app.enableShutdownHooks()
  return app
}
