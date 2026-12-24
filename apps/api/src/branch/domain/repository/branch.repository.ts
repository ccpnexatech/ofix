import type {
  BranchSummary,
  CreateBranchBody,
  PublicMapResponse,
  UpdateBranchBody,
} from '@ofix/shared'

export interface BranchRepository {
  active(): Promise<BranchSummary[]>
  /** Refuses with BRANCH_NAME_TAKEN. */
  add(branch: CreateBranchBody): Promise<BranchSummary>
  /** Null when the branch is not in this company. Refuses with BRANCH_NAME_TAKEN. */
  change(id: string, changes: UpdateBranchBody): Promise<BranchSummary | null>
  mapToken(): Promise<string>
  /** RN-15: only the active branches with a position, and only what a visitor needs. */
  publicMap(token: string): Promise<PublicMapResponse | null>
}
