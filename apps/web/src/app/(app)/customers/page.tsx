import type { Metadata } from 'next'
import Link from 'next/link'
import { loadCustomers } from '@/features/customers/api'
import { CustomerButton } from '@/features/customers/components/customer-dialog'
import { addressOf, pageOf, readValue } from '@/shared/http/address'
import { readSession } from '@/shared/session/read'
import { readText } from '@/shared/text/server'
import { Avatar } from '@/shared/ui/avatar'
import { EmptyState } from '@/shared/ui/card'
import { Icon } from '@/shared/ui/icon'
import { PageTitle } from '@/shared/ui/page-title'
import { Pagination } from '@/shared/ui/pagination'
import { Search } from '@/shared/ui/search'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await readText()
  return { title: t('nav.customers') }
}

export default async function CustomersPage({ searchParams }: PageProps<'/customers'>) {
  const search = await searchParams
  const q = readValue(search, 'q')
  const [{ user }, text, { data: customers, meta }] = await Promise.all([
    readSession(),
    readText(),
    loadCustomers(q, pageOf(search)),
  ])
  const { t } = text

  return (
    <>
      <PageTitle title={t('customers.count', { n: meta.total })} hint={t('customers.hint')}>
        {user.role === 'TECHNICIAN' ? null : <CustomerButton />}
      </PageTitle>
      <Search action="/customers" label={t('customers.search')} value={q ?? ''} />
      <div className="mt-5">
        {customers.length > 0 ? (
          <ul
            data-tour="customer-list"
            className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface"
          >
            {customers.map((customer) => (
              <li
                key={customer.id}
                className="relative flex items-center gap-4 p-4 transition-colors hover:bg-page sm:px-6"
              >
                <Avatar name={customer.name} />
                <div className="min-w-0 flex-1 md:grid md:grid-cols-[1.618fr_1fr_1fr] md:items-center md:gap-4">
                  <Link
                    href={`/customers/${customer.id}`}
                    className="block truncate font-semibold after:absolute after:inset-0"
                  >
                    {customer.name}
                  </Link>
                  <span className="block text-muted text-sm tabular-nums md:text-base">
                    {customer.phone}
                  </span>
                  <span className="hidden truncate text-muted md:block">
                    {customer.email ?? ''}
                  </span>
                </div>
                <Icon name="chevron" className="size-5 text-muted" />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title={t(q ? 'customers.notFound' : 'customers.empty')}>
            {t(q ? 'customers.notFoundHint' : 'customers.emptyHint')}
          </EmptyState>
        )}
      </div>
      <Pagination meta={meta} text={text} hrefOf={(page) => addressOf('/customers', { q, page })} />
    </>
  )
}
