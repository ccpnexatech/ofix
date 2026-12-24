import type {
  BranchesComparison,
  DashboardQuery,
  DashboardSummary,
  RevenueByMonth,
  RevenueByMonthQuery,
} from '@ofix/shared'
import type { Calendar } from '../../../shared/domain/calendar.js'
import type { Clock } from '../../../shared/domain/clock.js'
import { numbersScope, type Person } from '../../../shared/domain/person.js'
import type { Delivery, NumbersRepository } from '../repository/numbers.repository.js'

const HOUR_MS = 3_600_000
const revenueOf = (deliveries: Delivery[]) =>
  deliveries.reduce((sum, { revenueCents }) => sum + revenueCents, 0)
const hoursOf = ({ createdAt, deliveredAt }: Delivery) =>
  (deliveredAt.getTime() - createdAt.getTime()) / HOUR_MS

/** The definition of each number is in docs/business-rules.md. */
export class ReadNumbers {
  constructor(
    private readonly numbers: NumbersRepository,
    private readonly calendar: Calendar,
    private readonly clock: Clock,
  ) {}

  /** Without dates, the current month of the shop. */
  async summary(person: Person, query: DashboardQuery): Promise<DashboardSummary> {
    const scope = numbersScope(person, query.branchId)
    const now = this.clock.now()
    const from = query.from ?? this.calendar.startOfMonth(now)
    const to = query.to ?? now
    const [openOrders, overdueOrders, deliveries, answers] = await Promise.all([
      this.numbers.countOpen(scope),
      this.numbers.countOverdue(scope, now),
      this.numbers.deliveries(scope, from, to),
      this.numbers.answers(scope, from, to),
    ])
    const revenueCents = revenueOf(deliveries)
    const deliveredCount = deliveries.length
    const answered = answers.approved + answers.rejected
    const hours = deliveries.reduce((sum, delivery) => sum + hoursOf(delivery), 0)
    return {
      openOrders,
      overdueOrders,
      revenueCents,
      deliveredCount,
      avgTicketCents: deliveredCount ? Math.round(revenueCents / deliveredCount) : 0,
      quoteApprovalRate: answered ? answers.approved / answered : null,
      avgRepairTimeHours: deliveredCount ? Math.round((hours / deliveredCount) * 10) / 10 : null,
    }
  }

  byStatus(person: Person, branchId?: string) {
    return this.numbers.byStatus(numbersScope(person, branchId))
  }

  async revenueByMonth(person: Person, query: RevenueByMonthQuery): Promise<RevenueByMonth> {
    const now = this.clock.now()
    const scope = numbersScope(person, query.branchId)
    const from = this.calendar.startOfMonth(now, query.months - 1)
    const deliveries = await this.numbers.deliveries(scope, from, now)
    return Array.from({ length: query.months }, (_, index) => {
      const month = this.calendar.monthOf(this.calendar.startOfMonth(now, query.months - 1 - index))
      const inMonth = deliveries.filter(
        ({ deliveredAt }) => this.calendar.monthOf(deliveredAt) === month,
      )
      return { month, revenueCents: revenueOf(inMonth), deliveredCount: inMonth.length }
    })
  }

  async compareBranches(person: Person): Promise<BranchesComparison> {
    const branches = await this.numbers.activeBranches()
    return Promise.all(
      branches.map(async ({ id, name }) => {
        const { openOrders, overdueOrders, revenueCents, deliveredCount } = await this.summary(
          person,
          { branchId: id },
        )
        return {
          branchId: id,
          branchName: name,
          openOrders,
          overdueOrders,
          revenueCents,
          deliveredCount,
        }
      }),
    )
  }
}
