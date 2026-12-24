'use server'

import type { CreateUserBody, UpdateUserBody } from '@ofix/shared'
import { answer } from '@/shared/actions/answer'
import * as api from './api'

export async function addMember(body: CreateUserBody) {
  return answer(await api.addMember(body))
}

export async function changeMember(id: string, body: UpdateUserBody) {
  return answer(await api.changeMember(id, body))
}
