import type { Prisma } from '@ofix/database'
import type { ListUsersQuery, UpdateUserBody } from '@ofix/shared'
import { COMPANY } from '../../../shared/infrastructure/database/company-scope.js'
import type { Database } from '../../../shared/infrastructure/database/database.js'
import { contains, paginate } from '../../../shared/infrastructure/database/page.js'
import { refuseRepeated } from '../../../shared/infrastructure/database/unique.js'
import { type Account, toAuthUser } from '../../domain/account.js'
import type { AccountRepository } from '../../domain/repository/account.repository.js'

/** The password hash is never selected here. */
const MEMBER = {
  id: true,
  name: true,
  email: true,
  role: true,
  branchId: true,
  isActive: true,
  createdAt: true,
  branch: { select: { id: true, name: true } },
} satisfies Prisma.UserSelect

export const WITH_COMPANY = {
  tenant: { select: { name: true, slug: true, isActive: true } },
} as const
type Row = Prisma.UserGetPayload<{ include: typeof WITH_COMPANY }>

export const toAccount = ({ tenantId, tenant, ...user }: Row): Account => ({
  id: user.id,
  companyId: tenantId,
  companySlug: tenant.slug,
  branchId: user.branchId,
  name: user.name,
  email: user.email,
  role: user.role,
  passwordHash: user.passwordHash,
})

export class AccountRepositoryPrisma implements AccountRepository {
  constructor(private readonly database: Database) {}

  async findByEmail(email: string) {
    const rows = await this.database.unscoped.user.findMany({
      where: { email, isActive: true, tenant: { isActive: true } },
      include: WITH_COMPANY,
    })
    return rows.map(toAccount)
  }

  async profile(id: string) {
    const row = await this.database.client.user.findUniqueOrThrow({
      where: { id },
      include: {
        ...WITH_COMPANY,
        branch: { select: { id: true, name: true, city: true, state: true } },
      },
    })
    return {
      company: { name: row.tenant.name },
      user: toAuthUser(toAccount(row)),
      branch: row.branch,
      completedTours: row.completedTours,
    }
  }

  team(query: ListUsersQuery) {
    const where: Prisma.UserWhereInput = query.search
      ? { OR: [{ name: contains(query.search) }, { email: contains(query.search) }] }
      : {}
    const { user } = this.database.client
    return paginate(
      query,
      (page) => user.findMany({ where, select: MEMBER, orderBy: { name: 'asc' }, ...page }),
      () => user.count({ where }),
    )
  }

  add({ branchId = null, ...person }: Parameters<AccountRepository['add']>[0]) {
    const data = { ...person, branchId, tenantId: COMPANY }
    return refuseRepeated('EMAIL_TAKEN', this.database.client.user.create({ data, select: MEMBER }))
  }

  async change(id: string, data: UpdateUserBody) {
    const { user } = this.database.client
    if (!(await user.findUnique({ where: { id }, select: { id: true } }))) return null
    return user.update({ where: { id }, data, select: MEMBER })
  }

  async hasActiveBranch(id: string) {
    return (await this.database.client.branch.count({ where: { id, isActive: true } })) === 1
  }

  async completeTour(id: string, tour: string) {
    const { user } = this.database.client
    // One statement, so two tours that end together do not erase each other.
    await user.updateMany({
      where: { id, NOT: { completedTours: { has: tour } } },
      data: { completedTours: { push: tour } },
    })
    const row = await user.findUniqueOrThrow({ where: { id }, select: { completedTours: true } })
    return row.completedTours
  }
}
