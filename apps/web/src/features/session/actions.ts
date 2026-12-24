'use server'

import type { LoginBody } from '@ofix/shared'
import { redirect } from 'next/navigation'
import type { Answer } from '@/shared/actions/use-send'
import { closeSession, openSession } from './api'

export async function signIn(body: LoginBody): Promise<Answer> {
  const result = await openSession(body)
  if (result.ok) return { ok: true, data: null }
  // The same email in two companies: the form then asks which one.
  const fields = result.code === 'COMPANY_REQUIRED' ? { tenantSlug: ['company'] } : result.fields
  return { ok: false, message: result.message, fields }
}

export async function signOut(): Promise<void> {
  await closeSession()
  redirect('/login')
}
