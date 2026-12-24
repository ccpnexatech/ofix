import type { Account } from './account.js'

export interface PasswordVault {
  hash(password: string): Promise<string>
  /** Without a hash it spends the same time, so nobody learns which emails exist. */
  matches(password: string, hash: string | undefined): Promise<boolean>
}

export interface TokenMint {
  access(account: Account): Promise<string>
  refresh(): string
  hash(token: string): string
}
