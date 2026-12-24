import { Module } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { Database } from '../shared/infrastructure/database/database.js'
import { SystemClock } from '../shared/infrastructure/system-clock.js'
import type {
  AccountRepository,
  SessionRepository,
} from './domain/repository/account.repository.js'
import type { PasswordVault, TokenMint } from './domain/security.js'
import { SessionKeeper } from './domain/session-keeper.js'
import { ManageTeam } from './domain/use-case/manage-team.js'
import { RenewSession } from './domain/use-case/renew-session.js'
import { SignIn } from './domain/use-case/sign-in.js'
import { SignOut } from './domain/use-case/sign-out.js'
import { SessionController } from './infrastructure/http/session.controller.js'
import { TeamController } from './infrastructure/http/team.controller.js'
import { ACCOUNTS, SESSIONS } from './infrastructure/ports.js'
import { AccountRepositoryPrisma } from './infrastructure/repository/account.repository.prisma.js'
import { SessionRepositoryPrisma } from './infrastructure/repository/session.repository.prisma.js'
import { ArgonVault, JwtMint } from './infrastructure/security.js'

/** The only place that knows which implementation backs each port. */
@Module({
  controllers: [SessionController, TeamController],
  providers: [
    ArgonVault,
    { provide: JwtMint, useFactory: (jwt: JwtService) => new JwtMint(jwt), inject: [JwtService] },
    {
      provide: ACCOUNTS,
      useFactory: (database: Database) => new AccountRepositoryPrisma(database),
      inject: [Database],
    },
    {
      provide: SESSIONS,
      useFactory: (database: Database) => new SessionRepositoryPrisma(database),
      inject: [Database],
    },
    {
      provide: SessionKeeper,
      useFactory: (sessions: SessionRepository, tokens: TokenMint, clock: SystemClock) =>
        new SessionKeeper(sessions, tokens, clock),
      inject: [SESSIONS, JwtMint, SystemClock],
    },
    {
      provide: SignIn,
      useFactory: (accounts: AccountRepository, vault: PasswordVault, keeper: SessionKeeper) =>
        new SignIn(accounts, vault, keeper),
      inject: [ACCOUNTS, ArgonVault, SessionKeeper],
    },
    {
      provide: RenewSession,
      useFactory: (
        sessions: SessionRepository,
        tokens: TokenMint,
        keeper: SessionKeeper,
        clock: SystemClock,
      ) => new RenewSession(sessions, tokens, keeper, clock),
      inject: [SESSIONS, JwtMint, SessionKeeper, SystemClock],
    },
    {
      provide: SignOut,
      useFactory: (sessions: SessionRepository, tokens: TokenMint, clock: SystemClock) =>
        new SignOut(sessions, tokens, clock),
      inject: [SESSIONS, JwtMint, SystemClock],
    },
    {
      provide: ManageTeam,
      useFactory: (accounts: AccountRepository, vault: PasswordVault) =>
        new ManageTeam(accounts, vault),
      inject: [ACCOUNTS, ArgonVault],
    },
  ],
})
export class IdentityModule {}
