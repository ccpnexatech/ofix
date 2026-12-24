import type { Metadata } from 'next'
import { loadOrders, readTechnicians } from '@/features/orders/api'
import { OrderFilters } from '@/features/orders/components/order-filters'
import { OrderList } from '@/features/orders/components/order-list'
import { activeFilters, filtersOf, hrefWith, queryOf, TABS } from '@/features/orders/model/filters'
import { readBranchChoice } from '@/shared/branches/read'
import { readSession } from '@/shared/session/read'
import { readText } from '@/shared/text/server'
import { BranchPicker } from '@/shared/ui/branch-picker'
import { LinkButton } from '@/shared/ui/button'
import { EmptyState } from '@/shared/ui/card'
import { LinkTabs } from '@/shared/ui/link-tabs'
import { PageTitle } from '@/shared/ui/page-title'
import { Pagination } from '@/shared/ui/pagination'
import { Search } from '@/shared/ui/search'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await readText()
  return { title: t('nav.orders') }
}

export default async function OrdersPage({ searchParams }: PageProps<'/orders'>) {
  const search = await searchParams
  const filters = filtersOf(search)
  const [{ user }, text, { branches, branchId }] = await Promise.all([
    readSession(),
    readText(),
    readBranchChoice(search),
  ])
  const { t } = text
  const mine = user.role === 'TECHNICIAN'
  const [{ data: orders, meta }, technicians] = await Promise.all([
    loadOrders(queryOf(filters, branchId)),
    mine ? [] : readTechnicians(branchId),
  ])
  const filtered = Boolean(filters.q) || activeFilters(filters) > 0

  return (
    <>
      <PageTitle title={t('orders.count', { n: meta.total })} hint={t(`tab.${filters.tab}.hint`)}>
        {mine ? null : (
          <LinkButton icon="plus" href="/orders/new" data-tour="new-order">
            {t('orders.new')}
          </LinkButton>
        )}
      </PageTitle>
      <div className="space-y-5">
        <LinkTabs
          label={t('orders.tabs')}
          active={filters.tab}
          tabs={TABS.map((tab) => ({
            id: tab,
            label: t(`tab.${tab}`),
            href: hrefWith(filters, { tab, status: undefined }, branchId),
          }))}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Search
            action="/orders"
            label={t('orders.search')}
            value={filters.q ?? ''}
            keep={{ branchId, late: filters.late ? '1' : undefined }}
          />
          <BranchPicker branches={branches} value={branchId} />
          <OrderFilters filters={filters} branchId={branchId} technicians={technicians} />
          {mine ? (
            <LinkButton
              look={filters.technicianId ? 'action' : 'quiet'}
              aria-pressed={Boolean(filters.technicianId)}
              href={hrefWith(
                filters,
                { technicianId: filters.technicianId ? undefined : user.id },
                branchId,
              )}
            >
              {t('orders.mine')}
            </LinkButton>
          ) : null}
        </div>
        {orders.length > 0 ? (
          <OrderList orders={orders} text={text} now={new Date()} />
        ) : (
          <EmptyState title={t(filtered ? 'orders.notFound' : 'orders.empty')}>
            {t(filtered ? 'orders.notFoundHint' : 'orders.emptyHint')}
          </EmptyState>
        )}
        <Pagination
          meta={meta}
          text={text}
          hrefOf={(page) => hrefWith(filters, { page }, branchId)}
        />
      </div>
    </>
  )
}
