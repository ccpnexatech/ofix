import type { Branch } from '@ofix/database'
import type { BranchSummary, CreateBranchBody, UpdateBranchBody } from '@ofix/shared'
import { COMPANY } from '../../../shared/infrastructure/database/company-scope.js'
import type { Database } from '../../../shared/infrastructure/database/database.js'
import { refuseRepeated } from '../../../shared/infrastructure/database/unique.js'
import type { BranchRepository } from '../../domain/repository/branch.repository.js'

const summary = (branch: Branch): BranchSummary => ({
  id: branch.id,
  name: branch.name,
  phone: branch.phone,
  address: branch.address,
  city: branch.city,
  state: branch.state,
  zipCode: branch.zipCode,
  latitude: branch.latitude?.toString() ?? null,
  longitude: branch.longitude?.toString() ?? null,
})

export class BranchRepositoryPrisma implements BranchRepository {
  private readonly branches

  constructor(private readonly database: Database) {
    this.branches = database.client.branch
  }

  async active() {
    const rows = await this.branches.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    })
    return rows.map(summary)
  }

  async add(branch: CreateBranchBody) {
    const created = this.branches.create({ data: { ...branch, tenantId: COMPANY } })
    return summary(await refuseRepeated('BRANCH_NAME_TAKEN', created))
  }

  async change(id: string, data: UpdateBranchBody) {
    if ((await this.branches.count({ where: { id } })) === 0) return null
    const updated = this.branches.update({ where: { id }, data })
    return summary(await refuseRepeated('BRANCH_NAME_TAKEN', updated))
  }

  async mapToken() {
    const { publicMapToken } = await this.database.unscoped.tenant.findUniqueOrThrow({
      where: { id: this.database.company() },
      select: { publicMapToken: true },
    })
    return publicMapToken
  }

  async publicMap(publicMapToken: string) {
    const company = await this.database.unscoped.tenant.findUnique({
      where: { publicMapToken, isActive: true },
      select: {
        name: true,
        branches: {
          where: { isActive: true, latitude: { not: null }, longitude: { not: null } },
          orderBy: { name: 'asc' },
          select: {
            name: true,
            address: true,
            city: true,
            state: true,
            phone: true,
            latitude: true,
            longitude: true,
          },
        },
      },
    })
    if (!company) return null
    const branches = company.branches.map(({ latitude, longitude, ...branch }) => ({
      ...branch,
      lat: Number(latitude),
      lng: Number(longitude),
    }))
    return { tenantName: company.name, branches }
  }
}
