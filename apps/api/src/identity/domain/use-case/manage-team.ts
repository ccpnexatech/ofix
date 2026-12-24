import type { CreateUserBody, ListUsersQuery, UpdateUserBody } from '@ofix/shared'
import { Refusal } from '../../../shared/domain/refusal.js'
import type { AccountRepository } from '../repository/account.repository.js'
import type { PasswordVault } from '../security.js'

export class ManageTeam {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly passwords: PasswordVault,
  ) {}

  list(query: ListUsersQuery) {
    return this.accounts.team(query)
  }

  async add({ password, ...person }: CreateUserBody) {
    await this.assertBranch(person.branchId)
    return this.accounts.add({ ...person, passwordHash: await this.passwords.hash(password) })
  }

  async change(id: string, changes: UpdateUserBody) {
    await this.assertBranch(changes.branchId)
    const person = await this.accounts.change(id, changes)
    if (!person) throw new Refusal('USER_NOT_FOUND')
    return person
  }

  private async assertBranch(id: string | null | undefined): Promise<void> {
    if (id && !(await this.accounts.hasActiveBranch(id))) throw new Refusal('INVALID_BRANCH')
  }
}
