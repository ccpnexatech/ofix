import { existsSync } from 'node:fs'
import { z } from 'zod'

/** An empty line in .env means "not set". */
const optional = (schema: z.ZodString) =>
  z.preprocess((value) => value || undefined, schema.optional())

const environment = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3001),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET needs at least 32 characters'),
  WEB_PROXY_SECRET: optional(z.string().min(32, 'WEB_PROXY_SECRET needs at least 32 characters')),
  SHOP_TIMEZONE: z.string().default('America/Fortaleza'),
  ASSISTANT_MODE: z.enum(['local', 'anthropic']).default('local'),
  ANTHROPIC_API_KEY: optional(z.string().min(20)),
  ASSISTANT_MODEL: z.string().default('claude-opus-5-6'),
  ASSISTANT_EFFORT: z.enum(['low', 'medium', 'high']).default('medium'),
  THROTTLE_DISABLED: z.stringbool().default(false),
})
export type Environment = z.output<typeof environment>

let loaded: Environment | undefined

/** Stops at the start with a clear message instead of failing at the first request. */
export function readEnvironment(): Environment {
  if (loaded) return loaded
  if (existsSync('.env')) process.loadEnvFile('.env')
  const parsed = environment.safeParse(process.env)
  if (!parsed.success) throw new Error(`Invalid environment:\n${z.prettifyError(parsed.error)}`)
  loaded = parsed.data
  return loaded
}
