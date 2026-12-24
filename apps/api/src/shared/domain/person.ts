import type { Role } from '@ofix/shared'
import { Refusal } from './refusal.js'

/** Who is signed in. A person without a branch works in all of them. */
export interface Person {
  id: string
  companyId: string
  branchId: string | null
  role: Role
  name: string
}

/** RN-12: whoever belongs to a branch only touches what is in it. */
export function assertBranch(person: Person, branchId: string): void {
  if (person.branchId !== null && person.branchId !== branchId) throw new Refusal('OTHER_BRANCH')
}

export interface OrderScope {
  branchId?: string
  technicianId?: string
}

/** RN-12 and RN-14: the orders this person may count or list, inside the branch they asked for. */
export function branchScope(person: Person, asked?: string): OrderScope {
  if (asked !== undefined) assertBranch(person, asked)
  const branchId = asked ?? person.branchId
  return branchId === null ? {} : { branchId }
}

/** The numbers of a technician are only about their own orders. */
export function numbersScope(person: Person, asked?: string): OrderScope {
  const scope = branchScope(person, asked)
  return person.role === 'TECHNICIAN' ? { ...scope, technicianId: person.id } : scope
}
