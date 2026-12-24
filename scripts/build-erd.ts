import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/** Writes the entity diagram of docs/database.md from the schema. With --check it only compares. */
const root = join(import.meta.dirname, '..')
const schema = readFileSync(join(root, 'packages/database/prisma/schema.prisma'), 'utf8')
const target = join(root, 'docs/database.md')

const models = [...schema.matchAll(/^model (\w+) \{\n([\s\S]*?)^\}/gm)].map(
  ([, name = '', body = '']) => ({ name, lines: body.split('\n') }),
)
const names = new Set(models.map(({ name }) => name))

const tables = models.map(({ name, lines }) => {
  const fields = lines.flatMap((line) => {
    const [, field = '', type = '', optional = ''] = /^ {2}(\w+)\s+(\w+)(\[\]|\?)?/.exec(line) ?? []
    if (!field || names.has(type)) return []
    const key = line.includes('@id') ? ' PK' : line.includes('@unique') ? ' UK' : ''
    return [
      `    ${type}${optional === '[]' ? '_list' : ''} ${field}${key}${optional === '?' ? ' "opcional"' : ''}`,
    ]
  })
  return `  ${name} {\n${fields.join('\n')}\n  }`
})

const links = models.flatMap(({ name, lines }) =>
  lines.flatMap((line) => {
    const [, field = '', type = '', optional = ''] =
      /^ {2}(\w+)\s+(\w+)(\?)?\s+@relation\(.*fields:/.exec(line) ?? []
    return names.has(type) ? [`  ${type} ${optional ? '|o' : '||'}--o{ ${name} : ${field}`] : []
  }),
)

const diagram = `<!-- erd -->\n\`\`\`mermaid\nerDiagram\n${[...links, ...tables].join('\n')}\n\`\`\`\n<!-- /erd -->`
const current = readFileSync(target, 'utf8')
const updated = current.replace(/<!-- erd -->[\s\S]*<!-- \/erd -->/, () => diagram)

if (!process.argv.includes('--check')) {
  writeFileSync(target, updated)
} else if (updated !== current) {
  console.error('O diagrama de docs/database.md está desatualizado. Rode pnpm db:erd.')
  process.exitCode = 1
}
