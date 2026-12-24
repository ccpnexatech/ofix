import { OrderStatus } from '@ofix/shared'
import type { Metadata } from 'next'
import { loadComparison, loadNumbers } from '@/features/metrics/api'
import { Attention } from '@/features/metrics/components/attention'
import { type Bar, Bars } from '@/features/metrics/components/bars'
import { InsightsCard } from '@/features/metrics/components/insights-card'
import { KpiCard } from '@/features/metrics/components/kpi-card'
import { RevenueChart } from '@/features/metrics/components/revenue-chart'
import { kpisOf } from '@/features/metrics/model'
import { loadOrders } from '@/features/orders/api'
import { readBranchChoice } from '@/shared/branches/read'
import { addressOf } from '@/shared/http/address'
import { readSession } from '@/shared/session/read'
import { readText } from '@/shared/text/server'
import { BranchPicker } from '@/shared/ui/branch-picker'
import { PageTitle } from '@/shared/ui/page-title'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await readText()
  return { title: t('nav.dashboard') }
}

/** In the order a device goes through them. */
const OPEN_STEPS = [
  OrderStatus.RECEIVED,
  OrderStatus.IN_DIAGNOSIS,
  OrderStatus.QUOTE_SENT,
  OrderStatus.REJECTED,
  OrderStatus.APPROVED,
  OrderStatus.IN_REPAIR,
  OrderStatus.READY,
]

export default async function DashboardPage({ searchParams }: PageProps<'/dashboard'>) {
  const [{ user }, text, { branches, branchId }] = await Promise.all([
    readSession(),
    readText(),
    readBranchChoice(await searchParams),
  ])
  const { t, short } = text
  const comparing = user.role === 'ADMIN' && !branchId && branches.length > 1
  const [{ thisPeriod, lastPeriod, months, steps }, late, comparison] = await Promise.all([
    loadNumbers(branchId, new Date()),
    loadOrders({ overdue: 'true', branchId, perPage: 1 }),
    comparing ? loadComparison() : [],
  ])

  const countOf = (status: OrderStatus) => steps.find((step) => step.status === status)?.count ?? 0
  const stepBars: Bar[] = OPEN_STEPS.filter((status) => countOf(status) > 0).map((status) => ({
    id: status,
    label: t(`status.${status}`),
    value: countOf(status),
    shown: short(countOf(status), 'count'),
    href: addressOf('/orders', { tab: 'all', status, branchId }),
  }))
  const [busiest, second] = stepBars.toSorted((one, other) => other.value - one.value)
  const branchBars: Bar[] = comparison
    .toSorted((one, other) => other.revenueCents - one.revenueCents)
    .map((branch) => ({
      id: branch.branchId,
      label: branch.branchName,
      value: branch.revenueCents,
      shown: short(branch.revenueCents, 'money'),
      detail: t('compare.detail', { n: branch.overdueOrders, open: branch.openOrders }),
      href: addressOf('/dashboard', { branchId: branch.branchId }),
    }))

  return (
    <>
      <PageTitle
        title={t('dashboard.title', { name: user.name.split(' ')[0] ?? '' })}
        hint={t('dashboard.hint')}
      >
        <BranchPicker branches={branches} value={branchId} />
      </PageTitle>
      <div className="space-y-6">
        <Attention
          late={late.meta.total}
          open={thisPeriod.openOrders}
          first={late.data[0]}
          listHref={addressOf(
            '/orders',
            late.meta.total ? { tab: 'all', late: 1, branchId } : { branchId },
          )}
          text={text}
        />
        <section aria-labelledby="kpis" data-tour="kpis">
          <h2 id="kpis" className="mt-10 mb-4 font-semibold text-lg">
            {t('metrics.section')}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            {kpisOf(thisPeriod, lastPeriod).map((kpi) => (
              <KpiCard key={kpi.id} kpi={kpi} text={text} />
            ))}
          </div>
        </section>
        <div className="grid gap-6 lg:grid-cols-[1.618fr_1fr]">
          <RevenueChart months={months} text={text} />
          {busiest ? (
            <Bars
              tour="steps"
              title={
                busiest.value === second?.value
                  ? t('steps.spread')
                  : t('steps.busiest', { step: busiest.label, n: busiest.value })
              }
              subject={t('steps.subject', { n: thisPeriod.openOrders })}
              bars={stepBars}
            />
          ) : null}
        </div>
        {branchBars[0] ? (
          <Bars
            tour="compare"
            title={t('compare.title', { name: branchBars[0].label })}
            subject={t('compare.subject')}
            bars={branchBars}
          />
        ) : null}
        <InsightsCard branchId={branchId} key={branchId ?? 'all'} />
      </div>
    </>
  )
}
