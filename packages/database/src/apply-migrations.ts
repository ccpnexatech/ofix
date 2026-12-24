import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Client } from 'pg'

const FOLDER = join(import.meta.dirname, '../prisma/migrations')

/** Rebuilds an EMPTY schema from the migration files. Only for disposable test databases. */
export async function applyMigrations(connectionString: string): Promise<void> {
  if (!new URL(connectionString).pathname.includes('test')) {
    throw new Error('applyMigrations erases the database. Its name must contain "test".')
  }
  const entries = await readdir(FOLDER, { withFileTypes: true })
  const names = entries.filter((entry) => entry.isDirectory()).map(({ name }) => name)
  const client = new Client({ connectionString })
  await client.connect()
  try {
    await client.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public')
    for (const name of names.sort()) {
      await client.query(await readFile(join(FOLDER, name, 'migration.sql'), 'utf8'))
    }
  } finally {
    await client.end()
  }
}
