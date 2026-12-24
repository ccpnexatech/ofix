import { Module } from '@nestjs/common'
import { Database } from '../shared/infrastructure/database/database.js'
import { ManageBranches } from './domain/use-case/manage-branches.js'
import { BranchController } from './infrastructure/http/branch.controller.js'
import { BranchRepositoryPrisma } from './infrastructure/repository/branch.repository.prisma.js'

@Module({
  controllers: [BranchController],
  providers: [
    {
      provide: ManageBranches,
      useFactory: (database: Database) => new ManageBranches(new BranchRepositoryPrisma(database)),
      inject: [Database],
    },
  ],
})
export class BranchModule {}
