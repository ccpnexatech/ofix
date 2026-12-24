import { type CanActivate, type ExecutionContext, Inject, Injectable } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { JwtService } from '@nestjs/jwt'
import { accessTokenPayloadSchema, type Role } from '@ofix/shared'
import type { Person } from '../../domain/person.js'
import { Refusal } from '../../domain/refusal.js'
import { PUBLIC, ROLES, type SignedRequest } from './access.js'

/** Who is calling, and whether their role may call this route. Refuses by default. */
@Injectable()
export class AccessGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(JwtService) private readonly tokens: JwtService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()]
    if (this.reflector.getAllAndOverride<boolean | undefined>(PUBLIC, targets)) return true
    const request = context.switchToHttp().getRequest<SignedRequest>()
    request.person = await this.identify(request.header('authorization'))
    const roles = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES, targets)
    if (!roles?.includes(request.person.role)) throw new Refusal('FORBIDDEN')
    return true
  }

  private async identify(header = ''): Promise<Person> {
    const claims: unknown = await this.tokens
      .verifyAsync(header.replace(/^Bearer /, ''))
      .catch(() => null)
    const parsed = accessTokenPayloadSchema.safeParse(claims)
    if (!parsed.success) throw new Refusal('UNAUTHENTICATED')
    const { sub, tenantId, branchId, role, name } = parsed.data
    return { id: sub, companyId: tenantId, branchId, role, name }
  }
}
