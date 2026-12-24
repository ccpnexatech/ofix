import type { LoginBody } from '@ofix/shared'
import { Refusal } from '../../../shared/domain/refusal.js'
import type { AccountRepository } from '../repository/account.repository.js'
import type { PasswordVault } from '../security.js'
import type { OpenSession, SessionKeeper } from '../session-keeper.js'

export class SignIn {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly passwords: PasswordVault,
    private readonly keeper: SessionKeeper,
  ) {}

  async execute({ email, password, tenantSlug }: LoginBody): Promise<OpenSession> {
    const found = await this.accounts.findByEmail(email)
    if (found.length > 1 && tenantSlug === undefined) throw new Refusal('COMPANY_REQUIRED')
    const account = found.find(({ companySlug }) => [undefined, companySlug].includes(tenantSlug))
    const matches = await this.passwords.matches(password, account?.passwordHash)
    if (!account || !matches) throw new Refusal('INVALID_CREDENTIALS')
    return this.keeper.open(account)
  }
}
