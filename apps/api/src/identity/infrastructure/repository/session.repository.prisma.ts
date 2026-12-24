import type { Database } from '../../../shared/infrastructure/database/database.js'
import type { SessionRepository } from '../../domain/repository/account.repository.js'
import { toAccount, WITH_COMPANY } from './account.repository.prisma.js'

/** Sessions are read before there is a company, so they use the unscoped client (ADR-002). */
export class SessionRepositoryPrisma implements SessionRepository {
  private readonly tokens

  constructor({ unscoped }: Database) {
    this.tokens = unscoped.refreshToken
  }

  async start(userId: string, tokenHash: string, expiresAt: Date) {
    await this.tokens.create({ data: { userId, tokenHash, expiresAt } })
  }

  async find(tokenHash: string) {
    const row = await this.tokens.findUnique({
      where: { tokenHash },
      include: { user: { include: WITH_COMPANY } },
    })
    if (!row) return null
    const { id, expiresAt, revokedAt, user } = row
    const active = user.isActive && user.tenant.isActive
    return { id, expiresAt, revokedAt, active, account: toAccount(user) }
  }

  async end(tokenHash: string, now: Date) {
    await this.tokens.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: now },
    })
  }

  async endAll(userId: string, now: Date) {
    await this.tokens.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: now } })
  }
}
