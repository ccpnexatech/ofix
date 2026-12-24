import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fail } from './cli'

/** apps/api/.env is the only place with the connection. A variable already set wins. */
export function databaseUrl(): string {
  const file = join(import.meta.dirname, '../../apps/api/.env')
  if (!process.env.DATABASE_URL && existsSync(file)) process.loadEnvFile(file)
  return (
    process.env.DATABASE_URL ??
    fail('DATABASE_URL não definida. Copie apps/api/.env.example para apps/api/.env.')
  )
}
