import { Module } from '@nestjs/common'
import { Calendar } from '../shared/domain/calendar.js'
import { Database } from '../shared/infrastructure/database/database.js'
import { readEnvironment } from '../shared/infrastructure/environment.js'
import { SystemClock } from '../shared/infrastructure/system-clock.js'
import type { Mind } from './domain/fia.js'
import { AskFia } from './domain/use-case/ask-fia.js'
import { ReadNumbers } from './domain/use-case/read-numbers.js'
import { ClaudeMind } from './infrastructure/fia/claude-mind.js'
import { readGuide } from './infrastructure/fia/guide.js'
import { LocalMind } from './infrastructure/fia/local-mind.js'
import { DashboardController, FiaController } from './infrastructure/http/insights.controller.js'
import {
  NotesRepositoryPrisma,
  NumbersRepositoryPrisma,
} from './infrastructure/repository/numbers.repository.prisma.js'

export const MIND = Symbol('Mind')

/** ADR-012: the local mind by default. ASSISTANT_MODE=anthropic calls Claude, and has a cost. */
function chooseMind(): Mind {
  const environment = readEnvironment()
  if (environment.ASSISTANT_MODE === 'local') return new LocalMind(readGuide())
  return new ClaudeMind(
    {
      apiKey: environment.ANTHROPIC_API_KEY,
      model: environment.ASSISTANT_MODEL,
      effort: environment.ASSISTANT_EFFORT,
    },
    readGuide(),
  )
}

@Module({
  controllers: [DashboardController, FiaController],
  providers: [
    { provide: MIND, useFactory: chooseMind },
    {
      provide: ReadNumbers,
      useFactory: (database: Database, calendar: Calendar, clock: SystemClock) =>
        new ReadNumbers(new NumbersRepositoryPrisma(database), calendar, clock),
      inject: [Database, Calendar, SystemClock],
    },
    {
      provide: AskFia,
      useFactory: (mind: Mind, database: Database, numbers: ReadNumbers, clock: SystemClock) =>
        new AskFia(
          mind,
          new NotesRepositoryPrisma(database),
          {
            read: async (person, query) => {
              const [summary, byStatus] = await Promise.all([
                numbers.summary(person, query),
                numbers.byStatus(person, query.branchId),
              ])
              return { summary, byStatus }
            },
          },
          clock,
        ),
      inject: [MIND, Database, ReadNumbers, SystemClock],
    },
  ],
})
export class InsightsModule {}
