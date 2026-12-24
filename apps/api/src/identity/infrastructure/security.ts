import { createHash, randomBytes } from 'node:crypto'
import type { JwtService } from '@nestjs/jwt'
import type { AccessTokenPayload } from '@ofix/shared'
import * as argon2 from 'argon2'
import type { Account } from '../domain/account.js'
import type { PasswordVault, TokenMint } from '../domain/security.js'

/** OWASP baseline for Argon2id: 19 MiB, 2 passes, about 50 ms for each sign in. */
const ARGON2 = { type: argon2.argon2id, memoryCost: 19_456, timeCost: 2, parallelism: 1 } as const

export class ArgonVault implements PasswordVault {
  private readonly decoy = this.hash('no account has this password')

  hash(password: string): Promise<string> {
    return argon2.hash(password, ARGON2)
  }

  async matches(password: string, hash: string | undefined): Promise<boolean> {
    const right = await argon2.verify(hash ?? (await this.decoy), password)
    return right && hash !== undefined
  }
}

export class JwtMint implements TokenMint {
  constructor(private readonly jwt: JwtService) {}

  access({ id, companyId, branchId, role, name }: Account): Promise<string> {
    const claims: AccessTokenPayload = { sub: id, tenantId: companyId, branchId, role, name }
    return this.jwt.signAsync(claims)
  }

  refresh(): string {
    return randomBytes(32).toString('base64url')
  }

  /** 256 random bits need no slow hash. */
  hash(token: string): string {
    return createHash('sha256').update(token).digest('hex')
  }
}
