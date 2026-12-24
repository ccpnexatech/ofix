import type { Metadata } from 'next'
import Link from 'next/link'
import { loadEvents, loadOrder, readTechnicians } from '@/features/orders/api'
import { DiagnosisSection } from '@/features/orders/components/diagnosis-section'
import { OrderFacts } from '@/features/orders/components/order-facts'
import { OrderHero } from '@/features/orders/components/order-hero'
import { OrderHistory } from '@/features/orders/components/order-history'
import { OtherActions } from '@/features/orders/components/other-actions'
import { QuoteSection } from '@/features/orders/components/quote-section'
import { guide, hasDiagnosis, otherActions, permissions } from '@/features/orders/model/next-step'
import { isLate } from '@/shared/orders/trail'
import { StatusTag } from '@/shared/orders/trail-line'
import { readSession } from '@/shared/session/read'
import { readText } from '@/shared/text/server'
import { Icon } from '@/shared/ui/icon'

export async function generateMetadata({ params }: PageProps<'/orders/[id]'>): Promise<Metadata> {
  const { code, equipment } = await loadOrder((await params).id)
  return { title: `${equipment.brand} ${equipment.model}, ${code}` }
}

export default async function OrderPage({ params }: PageProps<'/orders/[id]'>) {
  const { id } = await params
  const [order, events, { user, company }, text] = await Promise.all([
    loadOrder(id),
    loadEvents(id),
    readSession(),
    readText(),
  ])
  const { t } = text
  const can = permissions(order, user)
  const technicians = can.assign ? await readTechnicians(order.branch.id) : []
  const links = [
    ...(order.warrantyParent ? [{ ...order.warrantyParent, label: t('order.cameFrom') }] : []),
    ...order.warrantyChildren.map((child) => ({ ...child, label: t('order.cameBack') })),
  ]
  const showQuote = order.quotes.length > 0 || (can.quote && hasDiagnosis(order))

  return (
    <>
      <Link
        href="/orders"
        className="-ml-3 inline-flex min-h-11 items-center gap-1 rounded-control px-3 text-muted transition-colors hover:text-ink"
      >
        <Icon name="back" />
        {t('nav.orders')}
      </Link>
      <div className="mt-2 mb-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="font-semibold text-2xl">
          {order.equipment.type} {order.equipment.brand} {order.equipment.model}
        </h1>
        <StatusTag status={order.status} text={text} />
        <p className="w-full max-w-none text-muted">
          <span className="tabular-nums">{order.code}</span>
          {links.map((link) => (
            <span key={link.id}>
              . {link.label}{' '}
              <Link
                href={`/orders/${link.id}`}
                className="font-semibold text-action underline underline-offset-4"
              >
                {link.code}
              </Link>
            </span>
          ))}
        </p>
      </div>
      <OrderHero
        order={order}
        guide={guide(order, user)}
        technicians={technicians}
        company={company.name}
      />
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.618fr_1fr]">
        <div className="space-y-6">
          {order.canceledReason ? (
            <p className="max-w-none rounded-card bg-danger-soft p-6">
              {t('order.canceledReason', { reason: order.canceledReason })}
            </p>
          ) : null}
          <DiagnosisSection order={order} canWrite={can.diagnosis} />
          {showQuote ? (
            <QuoteSection order={order} canWrite={can.quote} ready={hasDiagnosis(order)} />
          ) : null}
          <OtherActions orderId={order.id} actions={otherActions(order, user)} />
        </div>
        <div className="space-y-6">
          <OrderFacts
            order={order}
            late={isLate(order, new Date())}
            technicians={technicians}
            can={{ assign: can.assign, schedule: can.schedule }}
          />
          <OrderHistory events={events} text={text} />
        </div>
      </div>
    </>
  )
}
