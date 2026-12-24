import { Body, Controller, Get, Inject, Param, Patch, Post, Query } from '@nestjs/common'
import {
  type CreateCustomerBody,
  type CreateEquipmentBody,
  createCustomerBodySchema,
  createEquipmentBodySchema,
  type ListCustomersQuery,
  listCustomersQuerySchema,
  type UpdateCustomerBody,
  type UpdateEquipmentBody,
  updateCustomerBodySchema,
  updateEquipmentBodySchema,
} from '@ofix/shared'
import { Allow, Everyone } from '../../../shared/infrastructure/http/access.js'
import { IdPipe, ZodPipe } from '../../../shared/infrastructure/http/zod.pipe.js'
import { ManageCustomers } from '../../domain/use-case/manage-customers.js'

/** The orders of a customer are in the service-order module. */
@Controller()
export class CustomerController {
  constructor(@Inject(ManageCustomers) private readonly customers: ManageCustomers) {}

  @Everyone()
  @Get('customers')
  index(@Query(new ZodPipe(listCustomersQuerySchema)) query: ListCustomersQuery) {
    return this.customers.list(query)
  }

  @Allow('ADMIN', 'ATTENDANT')
  @Post('customers')
  store(@Body(new ZodPipe(createCustomerBodySchema)) body: CreateCustomerBody) {
    return this.customers.add(body)
  }

  @Everyone()
  @Get('customers/:id')
  show(@Param('id', new IdPipe()) id: string) {
    return this.customers.read(id)
  }

  @Allow('ADMIN', 'ATTENDANT')
  @Patch('customers/:id')
  update(
    @Param('id', new IdPipe()) id: string,
    @Body(new ZodPipe(updateCustomerBodySchema)) body: UpdateCustomerBody,
  ) {
    return this.customers.change(id, body)
  }

  @Allow('ADMIN', 'ATTENDANT')
  @Post('customers/:id/equipments')
  storeEquipment(
    @Param('id', new IdPipe()) id: string,
    @Body(new ZodPipe(createEquipmentBodySchema)) body: CreateEquipmentBody,
  ) {
    return this.customers.addEquipment(id, body)
  }

  @Allow('ADMIN', 'ATTENDANT')
  @Patch('equipments/:id')
  updateEquipment(
    @Param('id', new IdPipe()) id: string,
    @Body(new ZodPipe(updateEquipmentBodySchema)) body: UpdateEquipmentBody,
  ) {
    return this.customers.changeEquipment(id, body)
  }
}
