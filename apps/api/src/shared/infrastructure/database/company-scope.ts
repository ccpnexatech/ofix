import { Prisma } from '@ofix/database'
import { currentCompany } from './company-context.js'

/** A query on company data ran without a company. Always a mistake in the code, never of the person. */
export class CompanyIsolationError extends Error {
  constructor(model: string, operation: string) {
    super(`"${operation}" on "${model}" ran without a company in context`)
  }
}

/**
 * Models with tenantId. Left out on purpose: Tenant (the boundary itself), OrderCodeSequence (its key
 * has the company), RefreshToken (read before there is a company) and QuoteItem (reached by its quote).
 */
const SCOPED: ReadonlySet<string> = new Set([
  'Branch',
  'User',
  'Customer',
  'Equipment',
  'ServiceOrder',
  'Quote',
  'OrderEvent',
])
const CREATES = new Set(['create', 'createMany', 'createManyAndReturn'])

/** Satisfies the type of a create. The scope always replaces it, so it never reaches the database. */
export const COMPANY = ''

interface Args {
  where?: object
  data?: object | object[]
  create?: object
}

/** ADR-002: puts the company in every read and write. What the caller passes never widens it. */
export const companyScope = Prisma.defineExtension({
  name: 'company-scope',
  query: {
    $allModels: {
      $allOperations({ model, operation, args, query }) {
        if (!SCOPED.has(model)) return query(args)
        const tenantId = currentCompany()
        if (tenantId === undefined) throw new CompanyIsolationError(model, operation)
        const scoped = args as Args
        if (CREATES.has(operation)) {
          scoped.data = Array.isArray(scoped.data)
            ? scoped.data.map((row) => ({ ...row, tenantId }))
            : { ...scoped.data, tenantId }
        } else {
          scoped.where = { ...scoped.where, tenantId }
        }
        if (operation === 'upsert') scoped.create = { ...scoped.create, tenantId }
        return query(scoped as typeof args)
      },
    },
  },
})
