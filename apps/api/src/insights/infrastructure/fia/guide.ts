import { readFileSync } from 'node:fs'

/** Written from the docs by "pnpm assistant:context" (ADR-011). The CI refuses an old copy. */
export const readGuide = (): string =>
  readFileSync(new URL('./context.generated.md', import.meta.url), 'utf8')
