import 'server-only'
import { listBranchesResponseSchema } from '@ofix/shared'
import { cache } from 'react'
import { readValue, type Search } from '../http/address'
import { load } from '../http/request'
import { readSession } from '../session/read'

export const loadBranches = cache(() => load('/branches', listBranchesResponseSchema))

/** The branch of the screen: the fixed one of the person, or the one chosen in the address. */
export async function readBranchChoice(search: Search) {
  const { user } = await readSession()
  if (user.branchId) return { branches: [], branchId: undefined }
  const branches = await loadBranches()
  const wanted = readValue(search, 'branchId')
  return { branches, branchId: branches.find(({ id }) => id === wanted)?.id }
}
