import type { AuthUser, Role } from '@ofix/shared'

export interface Account {
  id: string
  companyId: string
  companySlug: string
  branchId: string | null
  name: string
  email: string
  role: Role
  passwordHash: string
}

export interface Session {
  id: string
  account: Account
  active: boolean
  expiresAt: Date
  revokedAt: Date | null
}

export interface TeamMember {
  id: string
  name: string
  email: string
  role: Role
  branchId: string | null
  isActive: boolean
  createdAt: Date
  branch: { id: string; name: string } | null
}

export const toAuthUser = (account: Account): AuthUser => ({
  id: account.id,
  tenantId: account.companyId,
  branchId: account.branchId,
  name: account.name,
  email: account.email,
  role: account.role,
})
