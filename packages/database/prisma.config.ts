import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig } from 'prisma/config'

// The API owns the connection string. Nothing is overwritten when the variable already exists.
const envFile = join(import.meta.dirname, '../../apps/api/.env')
if (!process.env.DATABASE_URL && existsSync(envFile)) process.loadEnvFile(envFile)

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: process.env.DATABASE_URL ?? '' },
})
