import { Body, Controller, Get, Inject, Param, Patch, Post } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'
import {
  type CreateBranchBody,
  createBranchBodySchema,
  type UpdateBranchBody,
  updateBranchBodySchema,
} from '@ofix/shared'
import { Allow, Everyone, Public } from '../../../shared/infrastructure/http/access.js'
import { IdPipe, ZodPipe } from '../../../shared/infrastructure/http/zod.pipe.js'
import { ManageBranches } from '../../domain/use-case/manage-branches.js'

@Controller()
export class BranchController {
  constructor(@Inject(ManageBranches) private readonly branches: ManageBranches) {}

  @Everyone()
  @Get('branches')
  index() {
    return this.branches.list()
  }

  @Everyone()
  @Get('branches/map-token')
  async mapToken() {
    return { publicMapToken: await this.branches.mapToken() }
  }

  /** ADR-013: the administrator opens and edits branches. */
  @Allow('ADMIN')
  @Post('branches')
  store(@Body(new ZodPipe(createBranchBodySchema)) body: CreateBranchBody) {
    return this.branches.add(body)
  }

  @Allow('ADMIN')
  @Patch('branches/:id')
  update(
    @Param('id', new IdPipe()) id: string,
    @Body(new ZodPipe(updateBranchBodySchema)) body: UpdateBranchBody,
  ) {
    return this.branches.change(id, body)
  }

  @Public()
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Get('public/map/:token')
  publicMap(@Param('token') token: string) {
    return this.branches.publicMap(token)
  }
}
