import { createClient } from '@ofix/database'
import { currentCompany } from './company-context.js'
import { companyScope } from './company-scope.js'

export class Database {
  /**
   * No company scope. Only where a company cannot exist yet: sign in, session renewal, public links
   * and the nightly sweep (ADR-002). Everything else uses "client".
   */
  readonly unscoped
  readonly client

  constructor(url: string) {
    this.unscoped = createClient(url)
    this.client = this.unscoped.$extends(companyScope)
  }

  company(): string {
    const id = currentCompany()
    if (id === undefined) throw new Error('This work needs a company in context.')
    return id
  }

  async onModuleDestroy(): Promise<void> {
    await this.unscoped.$disconnect()
  }
}

export type ScopedClient = Database['client']
export type Transaction = Parameters<Parameters<ScopedClient['$transaction']>[0]>[0]
