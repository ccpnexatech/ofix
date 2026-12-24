import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from '@nestjs/common'
import {
  type CompleteTourBody,
  type CreateUserBody,
  completeTourBodySchema,
  createUserBodySchema,
  type ListUsersQuery,
  listUsersQuerySchema,
  type UpdateUserBody,
  updateUserBodySchema,
} from '@ofix/shared'
import type { Person } from '../../../shared/domain/person.js'
import { Allow, Everyone, Me } from '../../../shared/infrastructure/http/access.js'
import { IdPipe, ZodPipe } from '../../../shared/infrastructure/http/zod.pipe.js'
import type { AccountRepository } from '../../domain/repository/account.repository.js'
import { ManageTeam } from '../../domain/use-case/manage-team.js'
import { ACCOUNTS } from '../ports.js'

@Controller('users')
export class TeamController {
  constructor(
    @Inject(ManageTeam) private readonly team: ManageTeam,
    @Inject(ACCOUNTS) private readonly accounts: AccountRepository,
  ) {}

  /** Attendants choose the technician of an order, so they read the names. */
  @Allow('ADMIN', 'ATTENDANT')
  @Get()
  index(@Query(new ZodPipe(listUsersQuerySchema)) query: ListUsersQuery) {
    return this.team.list(query)
  }

  @Allow('ADMIN')
  @Post()
  store(@Body(new ZodPipe(createUserBodySchema)) body: CreateUserBody) {
    return this.team.add(body)
  }

  /** Before ":id", so "me" is not read as an id. */
  @Everyone()
  @Patch('me/tours')
  async completeTour(
    @Body(new ZodPipe(completeTourBodySchema)) { tourId }: CompleteTourBody,
    @Me() person: Person,
  ) {
    return { completedTours: await this.accounts.completeTour(person.id, tourId) }
  }

  @Allow('ADMIN')
  @Patch(':id')
  update(
    @Param('id', new IdPipe()) id: string,
    @Body(new ZodPipe(updateUserBodySchema)) body: UpdateUserBody,
  ) {
    return this.team.change(id, body)
  }
}
