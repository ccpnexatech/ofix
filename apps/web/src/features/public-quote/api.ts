import 'server-only'
import { OrderStatus, publicQuoteResponseSchema } from '@ofix/shared'
import { cache } from 'react'
import { z } from 'zod'
import { request } from '@/shared/http/request'

const path = (token: string, action = '') => `/public/quotes/${encodeURIComponent(token)}${action}`

/** The page is read again after an answer, so this only confirms that it was taken. */
const answered = z.object({ orderStatus: z.enum(OrderStatus) })

export const readQuote = cache((token: string) => request(path(token), publicQuoteResponseSchema))
export const approveQuote = (token: string) =>
  request(path(token, '/approve'), answered, { method: 'POST', body: {} })
export const rejectQuote = (token: string, reason: string) =>
  request(path(token, '/reject'), answered, { method: 'POST', body: { reason } })
