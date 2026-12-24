import type { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import { AppModule } from '../../src/app.module.js'
import { configure } from '../../src/create-app.js'
import type { Mind } from '../../src/insights/domain/fia.js'
import { MIND } from '../../src/insights/insights.module.js'
import { testDatabaseUrl } from './database.js'

export const WEB_SECRET = 'the-website-secret-used-only-in-tests'

interface Options {
  /** Off by default, so a file can call the API as much as it needs. */
  throttle?: boolean
  mind?: Mind
}

/** The real application, with the same configuration of main.ts, on the test database. */
export async function createTestApp({
  throttle = false,
  mind,
}: Options = {}): Promise<INestApplication> {
  process.env.DATABASE_URL = testDatabaseUrl()
  process.env.JWT_SECRET = 'integration-test-secret-with-32+-chars!!'
  process.env.WEB_PROXY_SECRET = WEB_SECRET
  process.env.THROTTLE_DISABLED = String(!throttle)
  const builder = Test.createTestingModule({ imports: [AppModule] })
  if (mind) builder.overrideProvider(MIND).useValue(mind)
  const app = configure((await builder.compile()).createNestApplication({ logger: false }))
  await app.listen(0)
  return app
}
