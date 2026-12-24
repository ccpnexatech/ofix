import { Module } from '@nestjs/common'
import { Database } from '../shared/infrastructure/database/database.js'
import { ManageCustomers } from './domain/use-case/manage-customers.js'
import { CustomerController } from './infrastructure/http/customer.controller.js'
import { CustomerRepositoryPrisma } from './infrastructure/repository/customer.repository.prisma.js'

@Module({
  controllers: [CustomerController],
  providers: [
    {
      provide: ManageCustomers,
      useFactory: (database: Database) =>
        new ManageCustomers(new CustomerRepositoryPrisma(database)),
      inject: [Database],
    },
  ],
})
export class CustomerModule {}
