import { applyMigrations } from '@ofix/database'
import { testDatabaseUrl } from './database.js'

/** Rebuilds the test database from the migration files. */
export default async function setup(): Promise<void> {
  await applyMigrations(testDatabaseUrl())
}
