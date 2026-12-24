import { copyFileSync } from 'node:fs'

const file = 'insights/infrastructure/fia/context.generated.md'
copyFileSync(`src/${file}`, `dist/${file}`)
