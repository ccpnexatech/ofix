import type { Clock } from '../../../shared/domain/clock.js'
import { Refusal } from '../../../shared/domain/refusal.js'
import type { SessionRepository } from '../repository/account.repository.js'
import type { TokenMint } from '../security.js'
import { GRACE_MS, type OpenSession, type SessionKeeper } from '../session-keeper.js'

export class RenewSession {
  constructor(
    private readonly sessions: SessionRepository,
    private readonly tokens: TokenMint,
    private readonly keeper: SessionKeeper,
    private readonly clock: Clock,
  ) {}

  async execute(refreshToken: string): Promise<OpenSession> {
    const now = this.clock.now()
    const tokenHash = this.tokens.hash(refreshToken)
    const session = await this.sessions.find(tokenHash)
    if (!session?.active || session.expiresAt <= now) throw new Refusal('SESSION_EXPIRED')
    if (session.revokedAt && now.getTime() - session.revokedAt.getTime() > GRACE_MS) {
      // An old token came back: someone else may have it. Everyone signs in again.
      await this.sessions.endAll(session.account.id, now)
      throw new Refusal('SESSION_EXPIRED')
    }
    if (!session.revokedAt) await this.sessions.end(tokenHash, now)
    return this.keeper.open(session.account)
  }
}
