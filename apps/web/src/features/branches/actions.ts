'use server'

import type { CreateBranchBody } from '@ofix/shared'
import { answer } from '@/shared/actions/answer'
import { addBranch, changeBranch } from './api'

export async function saveBranch(id: string | null, body: CreateBranchBody) {
  return answer(await (id ? changeBranch(id, body) : addBranch(body)))
}
