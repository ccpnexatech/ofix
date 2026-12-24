import 'server-only'
import {
  branchesComparisonSchema,
  dashboardInsightsResultSchema,
  dashboardSummarySchema,
  ordersByStatusSchema,
  revenueByMonthSchema,
} from '@ofix/shared'
import { load, request } from '@/shared/http/request'
import { periodsOf } from './model'

export async function loadNumbers(branchId: string | undefined, now: Date) {
  const { current, previous } = periodsOf(now)
  const summary = (period: typeof current) =>
    load('/dashboard/summary', dashboardSummarySchema, { ...period, branchId })
  const [thisPeriod, lastPeriod, months, steps] = await Promise.all([
    summary(current),
    summary(previous),
    load('/dashboard/revenue-by-month', revenueByMonthSchema, { branchId, months: 6 }),
    load('/dashboard/orders-by-status', ordersByStatusSchema, { branchId }),
  ])
  return { thisPeriod, lastPeriod, months, steps }
}

export const loadComparison = () => load('/dashboard/branches-comparison', branchesComparisonSchema)

export const askInsights = (branchId?: string) =>
  request('/assistant/dashboard-insights', dashboardInsightsResultSchema, {
    method: 'POST',
    body: branchId ? { branchId } : {},
  })
