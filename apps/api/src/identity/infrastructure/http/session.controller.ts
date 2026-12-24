import { Body, Controller, Get, HttpCode, Inject, Post } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'
import { type LoginBody, loginBodySchema } from '@ofix/shared'
import { z } from 'zod'
import type { Person } from '../../../shared/domain/person.js'
import { Everyone, Me, Public } from '../../../shared/infrastructure/http/access.js'
import { ZodPipe } from '../../../shared/infrastructure/http/zod.pipe.js'
import type { AccountRepository } from '../../domain/repository/account.repository.js'
import { RenewSession } from '../../domain/use-case/renew-session.js'
import { SignIn } from '../../domain/use-case/sign-in.js'
import { SignOut } from '../../domain/use-case/sign-out.js'
import { ACCOUNTS } from '../ports.js'

const refreshBody = new ZodPipe(z.object({ refreshToken: z.string().min(20).max(200) }))
interface RefreshBody {
  refreshToken: string
}

/** The website keeps both tokens in its own cookies (ADR-016). Here they travel in the body. */
@Controller('auth')
export class SessionController {
  constructor(
    @Inject(SignIn) private readonly signIn: SignIn,
    @Inject(RenewSession) private readonly renewSession: RenewSession,
    @Inject(SignOut) private readonly signOut: SignOut,
    @Inject(ACCOUNTS) private readonly accounts: AccountRepository,
  ) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  @HttpCode(200)
  login(@Body(new ZodPipe(loginBodySchema)) body: LoginBody) {
    return this.signIn.execute(body)
  }

  @Public()
  @Post('refresh')
  @HttpCode(200)
  refresh(@Body(refreshBody) { refreshToken }: RefreshBody) {
    return this.renewSession.execute(refreshToken)
  }

  @Public()
  @Post('logout')
  @HttpCode(204)
  logout(@Body(refreshBody) { refreshToken }: RefreshBody) {
    return this.signOut.execute(refreshToken)
  }

  @Everyone()
  @Get('me')
  me(@Me() person: Person) {
    return this.accounts.profile(person.id)
  }
}
