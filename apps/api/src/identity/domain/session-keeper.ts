import type { LoginResponse } from '@ofix/shared'
import type { Clock } from '../../shared/domain/clock.js'
import { type Account, toAuthUser } from './account.js'
import type { SessionRepository } from './repository/account.repository.js'
import type { TokenMint } from './security.js'

export const SESSION_MS = 7 * 24 * 60 * 60 * 1000
/** ADR-016: two tabs renew with the same token. The late one still gets in. */
export const GRACE_MS = 30_000

export type OpenSession = LoginResponse & { refreshToken: string }

/** Opens a session: a short token to call the API and a long one to renew it. */
export class SessionKeeper {
  constructor(
    private readonly sessions: SessionRepository,
    private readonly tokens: TokenMint,
    private readonly clock: Clock,
  ) {}

  async open(account: Account): Promise<OpenSession> {
    const refreshToken = this.tokens.refresh()
    const expiresAt = new Date(this.clock.now().getTime() + SESSION_MS)
    await this.sessions.start(account.id, this.tokens.hash(refreshToken), expiresAt)
    return {
      accessToken: await this.tokens.access(account),
      refreshToken,
      user: toAuthUser(account),
    }
  }
}
