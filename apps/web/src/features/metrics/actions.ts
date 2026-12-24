'use server'

import type { Answer } from '@/shared/actions/use-send'
import { askInsights } from './api'

export async function readInsights(branchId?: string): Promise<Answer<string[]>> {
  const result = await askInsights(branchId)
  return result.ok
    ? { ok: true, data: result.data.insights }
    : { ok: false, message: result.message, fields: {} }
}
