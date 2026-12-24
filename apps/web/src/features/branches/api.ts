import 'server-only'
import { branchSummarySchema, type CreateBranchBody } from '@ofix/shared'
import { z } from 'zod'
import { load, request } from '@/shared/http/request'

export const loadMapToken = () =>
  load('/branches/map-token', z.object({ publicMapToken: z.string() }))
export const addBranch = (body: CreateBranchBody) =>
  request('/branches', branchSummarySchema, { method: 'POST', body })
export const changeBranch = (id: string, body: CreateBranchBody) =>
  request(`/branches/${id}`, branchSummarySchema, { method: 'PATCH', body })
