import 'server-only'
import { publicQuoteResponseSchema } from '@ofix/shared'
import { cache } from 'react'
import { request } from '@/shared/http/request'

const path = (token: string, action = '') => `/public/quotes/${encodeURIComponent(token)}${action}`

export const readQuote = cache((token: string) => request(path(token), publicQuoteResponseSchema))
export const approveQuote = (token: string) =>
  request(path(token, '/approve'), publicQuoteResponseSchema, { method: 'POST', body: {} })
export const rejectQuote = (token: string, reason: string) =>
  request(path(token, '/reject'), publicQuoteResponseSchema, { method: 'POST', body: { reason } })
