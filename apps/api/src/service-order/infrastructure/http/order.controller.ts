import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from '@nestjs/common'
import {
  type AssignTechnicianBody,
  assignTechnicianBodySchema,
  type CreateOrderBody,
  createOrderBodySchema,
  type ListOrdersQuery,
  listOrdersQuerySchema,
  type ReopenWarrantyBody,
  reopenWarrantyBodySchema,
  type TransitionBody,
  transitionBodySchema,
  type UpdateOrderBody,
  updateOrderBodySchema,
} from '@ofix/shared'
import type { Person } from '../../../shared/domain/person.js'
import { Allow, Everyone, Me } from '../../../shared/infrastructure/http/access.js'
import { IdPipe, ZodPipe } from '../../../shared/infrastructure/http/zod.pipe.js'
import { AssignTechnician } from '../../domain/use-case/assign-technician.js'
import { ChangeStatus } from '../../domain/use-case/change-status.js'
import { OpenOrder } from '../../domain/use-case/open-order.js'
import { ReadOrders } from '../../domain/use-case/read-orders.js'
import { ReopenWarranty } from '../../domain/use-case/reopen-warranty.js'
import { UpdateOrder } from '../../domain/use-case/update-order.js'

const listQuery = new ZodPipe(listOrdersQuerySchema)

@Controller()
export class OrderController {
  constructor(
    @Inject(ReadOrders) private readonly orders: ReadOrders,
    @Inject(OpenOrder) private readonly openOrder: OpenOrder,
    @Inject(UpdateOrder) private readonly updateOrder: UpdateOrder,
    @Inject(AssignTechnician) private readonly assignTechnician: AssignTechnician,
    @Inject(ChangeStatus) private readonly changeStatus: ChangeStatus,
    @Inject(ReopenWarranty) private readonly reopenWarranty: ReopenWarranty,
  ) {}

  @Everyone()
  @Get('orders')
  index(@Query(listQuery) query: ListOrdersQuery, @Me() person: Person) {
    return this.orders.list(query, person)
  }

  @Everyone()
  @Get('customers/:id/orders')
  ofCustomer(
    @Param('id', new IdPipe()) id: string,
    @Query(listQuery) query: ListOrdersQuery,
    @Me() person: Person,
  ) {
    return this.orders.ofCustomer(id, query, person)
  }

  @Allow('ADMIN', 'ATTENDANT')
  @Post('orders')
  store(@Body(new ZodPipe(createOrderBodySchema)) body: CreateOrderBody, @Me() person: Person) {
    return this.openOrder.execute(body, person)
  }

  @Everyone()
  @Get('orders/:id')
  show(@Param('id', new IdPipe()) id: string, @Me() person: Person) {
    return this.orders.detail(id, person)
  }

  @Everyone()
  @Get('orders/:id/events')
  events(@Param('id', new IdPipe()) id: string, @Me() person: Person) {
    return this.orders.events(id, person)
  }

  /** Which field each role may change is decided by the use case. */
  @Everyone()
  @Patch('orders/:id')
  update(
    @Param('id', new IdPipe()) id: string,
    @Body(new ZodPipe(updateOrderBodySchema)) body: UpdateOrderBody,
    @Me() person: Person,
  ) {
    return this.updateOrder.execute(id, body, person)
  }

  @Allow('ADMIN', 'ATTENDANT')
  @Post('orders/:id/assign')
  assign(
    @Param('id', new IdPipe()) id: string,
    @Body(new ZodPipe(assignTechnicianBodySchema)) { technicianId }: AssignTechnicianBody,
    @Me() person: Person,
  ) {
    return this.assignTechnician.execute(id, technicianId, person)
  }

  /** ADR-006: the only door for a change of status. Each action checks the role by itself. */
  @Everyone()
  @Post('orders/:id/transitions')
  transition(
    @Param('id', new IdPipe()) id: string,
    @Body(new ZodPipe(transitionBodySchema)) body: TransitionBody,
    @Me() person: Person,
  ) {
    return this.changeStatus.execute(id, body, person)
  }

  @Allow('ADMIN', 'ATTENDANT')
  @Post('orders/:id/warranty-reopen')
  warrantyReopen(
    @Param('id', new IdPipe()) id: string,
    @Body(new ZodPipe(reopenWarrantyBodySchema)) { reportedIssue }: ReopenWarrantyBody,
    @Me() person: Person,
  ) {
    return this.reopenWarranty.execute(id, reportedIssue, person)
  }
}
