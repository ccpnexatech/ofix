import type { OrderRowView } from '@ofix/shared'
import Link from 'next/link'
import type { Text } from '@/design/text'
import { isLate } from '@/shared/orders/trail'
import { StatusTag, TrailMark } from '@/shared/orders/trail-line'
import { Avatar } from '@/shared/ui/avatar'
import { Icon } from '@/shared/ui/icon'
import { LocalTime } from '@/shared/ui/local-time'

interface Props {
  orders: OrderRowView[]
  text: Text
  now: Date
  /** Hidden in the page of a customer, where the name would repeat in every line. */
  showCustomer?: boolean
}

export const deviceName = ({ type, brand, model }: OrderRowView['equipment']) =>
  `${type} ${brand} ${model}`

/** The whole line opens the order. On a phone each line becomes a short card. */
export function OrderList({ orders, text, now, showCustomer = true }: Props) {
  return (
    <ul
      data-tour="order-list"
      className="@container divide-y divide-line overflow-hidden rounded-card border border-line bg-surface"
    >
      {orders.map((order) => (
        <li
          key={order.id}
          className="relative grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 p-5 transition-colors hover:bg-page sm:px-6 @3xl:grid-cols-[minmax(0,1fr)_12rem_7rem_13rem]"
        >
          <div className="col-span-full min-w-0 @3xl:col-span-1">
            <Link
              href={`/orders/${order.id}`}
              className="font-semibold after:absolute after:inset-0"
            >
              {deviceName(order.equipment)}
            </Link>
            <p className="mt-0.5 text-muted text-sm">
              {showCustomer ? `${order.customer.name}. ` : ''}
              <span className="whitespace-nowrap tabular-nums">{order.code}</span>
            </p>
          </div>
          <div>
            <StatusTag status={order.status} text={text} />
          </div>
          <div className="order-last col-span-full @3xl:order-none @3xl:col-span-1">
            <TrailMark status={order.status} />
          </div>
          <Due order={order} text={text} now={now} />
        </li>
      ))}
    </ul>
  )
}

function Due({ order, text, now }: { order: OrderRowView; text: Text; now: Date }) {
  const { promisedAt, assignedTechnician, priority } = order
  const late = isLate(order, now)
  return (
    <div className="flex items-center justify-end gap-3 text-sm">
      {priority === 'URGENT' || priority === 'HIGH' ? (
        <span className="font-semibold">{text.t(`priority.${priority}`)}</span>
      ) : null}
      {promisedAt && order.status !== 'DELIVERED' && order.status !== 'CANCELED' ? (
        <span
          className={`flex items-center gap-1 whitespace-nowrap ${late ? 'font-semibold text-danger' : 'text-muted'}`}
        >
          {late ? <Icon name="alert" className="size-4" /> : null}
          <span className="sr-only">{text.t(late ? 'orders.late' : 'orders.promised')}</span>
          <LocalTime value={promisedAt} part="short" />
        </span>
      ) : null}
      {assignedTechnician ? (
        <span title={assignedTechnician.name}>
          <Avatar name={assignedTechnician.name} className="size-8 text-xs" />
          <span className="sr-only">{assignedTechnician.name}</span>
        </span>
      ) : null}
    </div>
  )
}
