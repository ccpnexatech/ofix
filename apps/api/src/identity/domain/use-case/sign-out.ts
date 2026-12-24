import type { Clock } from '../../../shared/domain/clock.js'
import type { SessionRepository } from '../repository/account.repository.js'
import type { TokenMint } from '../security.js'
import { GRACE_MS } from '../session-keeper.js'

/** Dated before the grace of RenewSession, so a token that signed out never renews. Safe to repeat. */
export class SignOut {
  constructor(
    private readonly sessions: SessionRepository,
    private readonly tokens: TokenMint,
    private readonly clock: Clock,
  ) {}

  async execute(refreshToken: string): Promise<void> {
    const past = new Date(this.clock.now().getTime() - 2 * GRACE_MS)
    await this.sessions.end(this.tokens.hash(refreshToken), past)
  }
}
