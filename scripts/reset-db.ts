import { execFileSync } from 'node:child_process'
import { parseArgs } from 'node:util'
import { closePrompts, confirm, fail } from './lib/cli'
import { databaseUrl } from './lib/env'

const USAGE = `reset-db: APAGA o banco de desenvolvimento e refaz com os dados de demonstração.

Uso: pnpm exec tsx scripts/reset-db.ts [--yes]
Só aceita um banco em localhost, e nunca com NODE_ENV=production.`

const { values } = parseArgs({ options: { yes: { type: 'boolean' }, help: { type: 'boolean' } } })

if (values.help) {
  console.log(USAGE)
} else {
  const { hostname, pathname } = new URL(databaseUrl())
  if (process.env.NODE_ENV === 'production' || !['localhost', '127.0.0.1'].includes(hostname)) {
    fail(`reset-db só apaga um banco local. Este está em ${hostname}.`)
  }
  const sure = await confirm(
    `Isso apaga TUDO em ${hostname}${pathname}. Continuar?`,
    values.yes ?? false,
  )
  closePrompts()
  if (sure) {
    const run = (...args: string[]) => execFileSync('pnpm', args, { stdio: 'inherit' })
    run('--filter', '@ofix/database', 'exec', 'prisma', 'migrate', 'reset', '--force')
    run('db:seed')
  } else {
    console.log('Nada foi alterado.')
  }
}
