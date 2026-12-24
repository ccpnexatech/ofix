import type { Prisma } from '@ofix/database'
import type { PublicQuoteResponse } from '@ofix/shared'
import { runInCompany } from '../../../shared/infrastructure/database/company-context.js'
import { COMPANY } from '../../../shared/infrastructure/database/company-scope.js'
import type { Database } from '../../../shared/infrastructure/database/database.js'
import { refuseRepeated } from '../../../shared/infrastructure/database/unique.js'
import type { NewEvent, Quote, QuoteItem } from '../../domain/entity/service-order.js'
import type {
  PublicQuoteRepository,
  QuoteRepository,
} from '../../domain/repository/quote.repository.js'
import { record } from './order.repository.prisma.js'

const COUNTED = { _count: { select: { items: true } } } as const
type Row = Prisma.QuoteGetPayload<{ include: typeof COUNTED }>

const toQuote = ({ tenantId, _count, ...row }: Row): Quote => ({
  ...row,
  companyId: tenantId,
  itemCount: _count.items,
})

const NEWEST = { version: 'desc' } as const
const WITH_ITEMS = { ...COUNTED, items: true } as const

export class QuoteRepositoryPrisma implements QuoteRepository {
  constructor(private readonly database: Database) {}

  async latest(serviceOrderId: string) {
    const row = await this.database.client.quote.findFirst({
      where: { serviceOrderId },
      orderBy: NEWEST,
      include: COUNTED,
    })
    return row && toQuote(row)
  }

  async find(id: string) {
    const row = await this.database.client.quote.findUnique({ where: { id }, include: COUNTED })
    return row && toQuote(row)
  }

  add(serviceOrderId: string, version: number, items: QuoteItem[], event: NewEvent) {
    const saved = this.database.client.$transaction(async (tx) => {
      const quote = await tx.quote.create({
        data: {
          tenantId: COMPANY,
          serviceOrderId,
          version,
          totalCents: items.reduce((sum, { subtotalCents }) => sum + subtotalCents, 0),
          items: { create: items },
        },
        include: WITH_ITEMS,
      })
      await record(tx, serviceOrderId, event)
      return { ...toQuote(quote), items: quote.items }
    })
    return refuseRepeated('ACTIVE_QUOTE_EXISTS', saved)
  }

  replaceItems(id: string, items: QuoteItem[], totalCents: number) {
    return this.database.client.$transaction(async (tx) => {
      // Locks the row, so a quote being sent at this moment is not repriced.
      const { count } = await tx.quote.updateMany({
        where: { id, status: 'DRAFT' },
        data: { totalCents },
      })
      if (count === 0) return null
      await tx.quoteItem.deleteMany({ where: { quoteId: id } })
      const quote = await tx.quote.update({
        where: { id },
        data: { items: { create: items } },
        include: WITH_ITEMS,
      })
      return { ...toQuote(quote), items: quote.items }
    })
  }

  async itemsOf(quoteId: string) {
    // By the quote, which has the company. An item alone does not know whose it is.
    const quote = await this.database.client.quote.findUnique({
      where: { id: quoteId },
      include: { items: true },
    })
    return (quote?.items ?? []).map(
      ({ kind, description, quantity, unitPriceCents, subtotalCents }) => ({
        ...{ kind, description, quantity, unitPriceCents, subtotalCents },
      }),
    )
  }

  async approvedLabor(serviceOrderId: string) {
    const quote = await this.database.client.quote.findFirst({
      where: { serviceOrderId, status: 'APPROVED' },
      orderBy: NEWEST,
      include: { items: { where: { kind: 'LABOR' } } },
    })
    return quote?.items ?? []
  }
}

/** ADR-002 and ADR-005: the token is the key, so these reads have no company yet. */
export class PublicQuoteRepositoryPrisma implements PublicQuoteRepository {
  private readonly unscoped

  constructor(database: Database) {
    this.unscoped = database.unscoped
  }

  async findByToken(publicToken: string) {
    const row = await this.unscoped.quote.findUnique({
      where: { publicToken },
      include: { ...COUNTED, serviceOrder: true },
    })
    if (!row) return null
    const { serviceOrder, ...quote } = row
    return { quote: toQuote(quote), order: { ...serviceOrder, companyId: serviceOrder.tenantId } }
  }

  async isLatest({ serviceOrderId, version }: Quote) {
    return (
      (await this.unscoped.quote.count({ where: { serviceOrderId, version: { gt: version } } })) ===
      0
    )
  }

  async view({ id }: Quote): Promise<PublicQuoteResponse> {
    const quote = await this.unscoped.quote.findUniqueOrThrow({
      where: { id },
      include: {
        tenant: { select: { name: true } },
        items: {
          orderBy: [{ kind: 'asc' }, { description: 'asc' }],
          select: {
            kind: true,
            description: true,
            quantity: true,
            unitPriceCents: true,
            subtotalCents: true,
          },
        },
        serviceOrder: {
          include: {
            branch: { select: { name: true, city: true, state: true, phone: true } },
            equipment: true,
          },
        },
      },
    })
    const { serviceOrder: order, tenant, items } = quote
    const { type, brand, model } = order.equipment
    return {
      company: { name: tenant.name, branch: order.branch },
      order: {
        code: order.code,
        equipment: `${type} ${brand} ${model}`,
        reportedIssue: order.reportedIssue,
        diagnosis: order.technicalDiagnosis,
      },
      quote: {
        version: quote.version,
        status: quote.status,
        items,
        totalCents: quote.totalCents,
        tokenExpiresAt: quote.tokenExpiresAt?.toISOString() ?? null,
        decidedAt: (quote.approvedAt ?? quote.rejectedAt)?.toISOString() ?? null,
        rejectionReason: quote.rejectionReason,
      },
    }
  }

  async overdue(now: Date) {
    const rows = await this.unscoped.quote.findMany({
      where: { status: 'SENT', tokenExpiresAt: { lt: now } },
      include: COUNTED,
    })
    return rows.map(toQuote)
  }

  async expire(quotes: Quote[]) {
    for (const { id, companyId, serviceOrderId, version } of quotes) {
      await this.unscoped.$transaction(async (tx) => {
        const { count } = await tx.quote.updateMany({
          where: { id, status: 'SENT' },
          data: { status: 'EXPIRED' },
        })
        // Someone else expired it first: the trail already has its line.
        if (count === 0) return
        await tx.orderEvent.create({
          data: {
            tenantId: companyId,
            serviceOrderId,
            actorType: 'SYSTEM',
            type: 'QUOTE_EXPIRED',
            metadata: { quoteId: id, version },
          },
        })
      })
    }
  }

  inCompanyOf<T>({ companyId }: Quote, work: () => Promise<T>) {
    return runInCompany(companyId, work)
  }
}
