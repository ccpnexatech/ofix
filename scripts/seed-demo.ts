import { parseArgs } from 'node:util'
import { createDb } from './lib/db'
import { DEMO_PASSWORD } from './seed/data'
import { plantDemo } from './seed/plant'

const USAGE = `seed-demo: grava os dados de demonstração. Pode repetir sem medo.

  - "TecNorte Assistência", com 2 filiais, 26 OS em todas as etapas e 6 meses de entregas
  - "Eletrolar Recife", com 1 filial, para mostrar que uma empresa não vê a outra

Uso: pnpm db:seed
     pnpm db:seed --json   (só os links e e-mails, para os testes)`

const { values } = parseArgs({
  options: { help: { type: 'boolean' }, json: { type: 'boolean' } },
})

if (values.help) {
  console.log(USAGE)
} else {
  const db = createDb()
  const planted = await plantDemo(db)
  await db.$disconnect()
  if (values.json) {
    console.log(JSON.stringify(planted))
  } else {
    for (const { company, mapToken, quoteTokens, team } of planted) {
      console.log(`\n${company}`)
      console.log(`  Mapa público: /m/${mapToken}`)
      for (const token of quoteTokens) console.log(`  Orçamento esperando resposta: /q/${token}`)
      for (const { email, role, branch } of team) {
        console.log(`  ${email.padEnd(24)} ${role.padEnd(11)} ${branch ?? 'todas as filiais'}`)
      }
    }
    console.log(`\nSenha de todos: ${DEMO_PASSWORD}`)
  }
}
