import { AsyncLocalStorage } from 'node:async_hooks'

const storage = new AsyncLocalStorage<string>()

/**
 * Every query inside "work" belongs to this company. A Prisma query only runs when awaited, so
 * always await it inside: awaited outside, it has no company and is refused.
 */
export const runInCompany = <T>(companyId: string, work: () => T): T => storage.run(companyId, work)

export const currentCompany = (): string | undefined => storage.getStore()
