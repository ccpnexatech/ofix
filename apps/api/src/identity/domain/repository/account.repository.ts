import type {
  CreateUserBody,
  ListUsersQuery,
  MeResponse,
  Paginated,
  UpdateUserBody,
} from '@ofix/shared'
import type { Account, Session, TeamMember } from '../account.js'

export interface AccountRepository {
  /** Active people with this email, in every active company. */
  findByEmail(email: string): Promise<Account[]>
  profile(id: string): Promise<MeResponse>
  team(query: ListUsersQuery): Promise<Paginated<TeamMember>>
  /** Refuses with EMAIL_TAKEN. */
  add(person: Omit<CreateUserBody, 'password'> & { passwordHash: string }): Promise<TeamMember>
  /** Null when the person is not in this company. */
  change(id: string, changes: UpdateUserBody): Promise<TeamMember | null>
  hasActiveBranch(id: string): Promise<boolean>
  completeTour(id: string, tour: string): Promise<string[]>
}

export interface SessionRepository {
  start(accountId: string, tokenHash: string, expiresAt: Date): Promise<void>
  find(tokenHash: string): Promise<Session | null>
  /** Keeps the first date when it was already ended. */
  end(tokenHash: string, now: Date): Promise<void>
  endAll(accountId: string, now: Date): Promise<void>
}
