import type { CreateBranchBody, PublicMapResponse, UpdateBranchBody } from '@ofix/shared'
import { Refusal } from '../../../shared/domain/refusal.js'
import type { BranchRepository } from '../repository/branch.repository.js'

export class ManageBranches {
  constructor(private readonly branches: BranchRepository) {}

  list() {
    return this.branches.active()
  }

  mapToken() {
    return this.branches.mapToken()
  }

  add(branch: CreateBranchBody) {
    return this.branches.add(branch)
  }

  async change(id: string, changes: UpdateBranchBody) {
    const branch = await this.branches.change(id, changes)
    if (!branch) throw new Refusal('BRANCH_NOT_FOUND')
    return branch
  }

  /** RN-15: the token is the key. Changing it ends the old link. */
  async publicMap(token: string): Promise<PublicMapResponse> {
    const map = await this.branches.publicMap(token)
    if (!map) throw new Refusal('MAP_NOT_FOUND')
    return map
  }
}
