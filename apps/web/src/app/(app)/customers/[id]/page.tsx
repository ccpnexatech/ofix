import type { Metadata } from 'next'
import Link from 'next/link'
import { loadCustomer, loadCustomerOrders } from '@/features/customers/api'
import { CustomerButton } from '@/features/customers/components/customer-dialog'
import { EquipmentList } from '@/features/customers/components/equipment-list'
import { OrderList } from '@/features/orders/components/order-list'
import { readSession } from '@/shared/session/read'
import { readText } from '@/shared/text/server'
import { LinkButton } from '@/shared/ui/button'
import { CARD, EmptyState } from '@/shared/ui/card'
import { Icon } from '@/shared/ui/icon'

export async function generateMetadata({
  params,
}: PageProps<'/customers/[id]'>): Promise<Metadata> {
  const { name } = await loadCustomer((await params).id)
  return { title: name }
}

export default async function CustomerPage({ params }: PageProps<'/customers/[id]'>) {
  const { id } = await params
  const [customer, { data: orders }, { user }, text] = await Promise.all([
    loadCustomer(id),
    loadCustomerOrders(id),
    readSession(),
    readText(),
  ])
  const { t } = text
  const canWrite = user.role !== 'TECHNICIAN'
  const facts = [
    [t('customer.email'), customer.email],
    [t('customer.document'), customer.document],
    [t('customer.address'), customer.address],
    [t('customer.notes'), customer.notes],
  ].filter(([, value]) => value)

  return (
    <>
      <Link
        href="/customers"
        className="-ml-3 inline-flex min-h-11 items-center gap-1 rounded-control px-3 text-muted transition-colors hover:text-ink"
      >
        <Icon name="back" />
        {t('nav.customers')}
      </Link>
      <div className="mt-2 mb-6 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="font-semibold text-2xl">{customer.name}</h1>
          <a
            href={`tel:${customer.phone.replaceAll(/[^\d+]/g, '')}`}
            className="mt-1 flex min-h-11 w-fit items-center gap-2 text-muted hover:text-ink"
          >
            <Icon name="phone" />
            <span className="tabular-nums">{customer.phone}</span>
          </a>
        </div>
        {canWrite ? (
          <div className="flex flex-wrap gap-2">
            <LinkButton icon="plus" href={`/orders/new?customerId=${customer.id}`}>
              {t('orders.new')}
            </LinkButton>
            <CustomerButton customer={customer} />
          </div>
        ) : null}
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
        <section aria-labelledby="history" data-tour="customer-orders">
          <h2 id="history" className="mb-4 font-semibold text-lg">
            {t('customer.orders', { n: orders.length })}
          </h2>
          {orders.length > 0 ? (
            <OrderList orders={orders} text={text} now={new Date()} showCustomer={false} />
          ) : (
            <EmptyState title={t('customer.noOrders')}>{t('customer.noOrdersHint')}</EmptyState>
          )}
        </section>
        <div className="space-y-6">
          <EquipmentList
            customerId={customer.id}
            equipments={customer.equipments}
            canWrite={canWrite}
          />
          {facts.length > 0 ? (
            <dl className={`space-y-5 ${CARD}`}>
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-muted text-sm">{label}</dt>
                  <dd className="mt-1 whitespace-pre-line break-words">{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </div>
    </>
  )
}
