'use server'

import { answer } from '@/shared/actions/answer'
import * as api from './api'

export async function approveQuote(token: string) {
  return answer(await api.approveQuote(token))
}

export async function rejectQuote(token: string, reason: string) {
  return answer(await api.rejectQuote(token, reason))
}
