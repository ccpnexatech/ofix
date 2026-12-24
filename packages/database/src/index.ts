import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from './generated/client.js'

export { applyMigrations } from './apply-migrations.js'
export * from './generated/client.js'

/** The raw client, with no company scope. Domain code uses the scoped one of the API (ADR-002). */
export function createClient(connectionString: string): PrismaClient {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) })
}
