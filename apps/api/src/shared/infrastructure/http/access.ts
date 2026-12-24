import { createParamDecorator, type ExecutionContext, SetMetadata } from '@nestjs/common'
import type { Role } from '@ofix/shared'
import type { Request } from 'express'
import type { Person } from '../../domain/person.js'

export interface SignedRequest extends Request {
  person?: Person
}

export const PUBLIC = 'access:public'
export const ROLES = 'access:roles'

/** Reachable without signing in. */
export const Public = () => SetMetadata(PUBLIC, true)

/** Who may call the route. A route with neither Public nor Allow is refused to everyone. */
export const Allow = (...roles: [Role, ...Role[]]) => SetMetadata(ROLES, roles)
export const Everyone = () => Allow('ADMIN', 'TECHNICIAN', 'ATTENDANT')

export const Me = createParamDecorator((_: unknown, context: ExecutionContext): Person => {
  const { person } = context.switchToHttp().getRequest<SignedRequest>()
  if (!person) throw new Error('@Me() was used on a public route.')
  return person
})
