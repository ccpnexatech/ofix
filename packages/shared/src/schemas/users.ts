import { z } from 'zod'

import { Role } from '../enums.js'
import { passwordSchema } from './auth.js'
import { paginationQuerySchema } from './pagination.js'

export const createUserBodySchema = z.object({
  name: z.string().trim().min(2, 'name'),
  email: z.email('email').toLowerCase(),
  password: passwordSchema,
  role: z.enum(Role),
  branchId: z.uuid().nullable().optional(),
})
export type CreateUserBody = z.infer<typeof createUserBodySchema>

export const updateUserBodySchema = z
  .object({
    name: z.string().trim().min(2),
    role: z.enum(Role),
    branchId: z.uuid().nullable(),
    isActive: z.boolean(),
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0, 'nothing')
export type UpdateUserBody = z.infer<typeof updateUserBodySchema>

export const listUsersQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().min(1).optional(),
})
export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>

/** PATCH /users/me/tours (spec 009): records a completed/skipped tour. */
export const completeTourBodySchema = z.object({
  tourId: z
    .string()
    .trim()
    .min(1)
    .max(50)
    .regex(/^[a-z0-9-]+$/, 'tour'),
})
export type CompleteTourBody = z.infer<typeof completeTourBodySchema>
