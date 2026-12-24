import 'server-only'
import { type CreateUserBody, memberViewSchema, paginated, type UpdateUserBody } from '@ofix/shared'
import { load, request } from '@/shared/http/request'

export const loadTeam = () => load('/users', paginated(memberViewSchema), { perPage: 100 })
export const addMember = (body: CreateUserBody) =>
  request('/users', memberViewSchema, { method: 'POST', body })
export const changeMember = (id: string, body: UpdateUserBody) =>
  request(`/users/${id}`, memberViewSchema, { method: 'PATCH', body })
