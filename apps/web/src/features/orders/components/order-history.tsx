import type { OrderEventView } from '@ofix/shared'
import type { Text } from '@/design/text'
import { CARD } from '@/shared/ui/card'
import { LocalTime } from '@/shared/ui/local-time'

const KNOWN = [
  'ORDER_CREATED',
  'TECHNICIAN_ASSIGNED',
  'QUOTE_VERSION_CREATED',
  'QUOTE_EXPIRED',
  'WARRANTY_REOPENED',
] as const
type Known = (typeof KNOWN)[number]

function titleOf({ type, toStatus, metadata }: OrderEventView, { t }: Text): string {
  if (type === 'STATUS_CHANGED' && toStatus) return t(`history.${toStatus}`)
  const known = KNOWN.find((each): each is Known => each === type)
  return known ? t(`history.${known}`, { name: String(metadata?.technicianName ?? '') }) : type
}

function authorOf({ actorType, actorName }: OrderEventView, { t }: Text): string {
  return actorType === 'USER' && actorName ? actorName : t(`author.${actorType}`)
}

/** The newest first, because the question is almost always "what happened last?". */
export function OrderHistory({ events, text }: { events: OrderEventView[]; text: Text }) {
  return (
    <section aria-labelledby="history" data-tour="history" className={CARD}>
      <h2 id="history" className="font-semibold text-lg">
        {text.t('history.title')}
      </h2>
      <ol className="mt-6">
        {events.toReversed().map((event, index) => (
          <li key={event.id} className="group relative pb-6 pl-6 last:pb-0">
            <span
              aria-hidden="true"
              className="absolute top-2 bottom-0 left-[0.3125rem] w-0.5 bg-line group-last:hidden"
            />
            <span
              aria-hidden="true"
              className={`absolute top-1.5 left-0 size-3 rounded-full ring-3 ring-surface ${index === 0 ? 'bg-action' : 'bg-line'}`}
            />
            <p className={index === 0 ? 'font-semibold' : ''}>{titleOf(event, text)}</p>
            {typeof event.metadata?.reason === 'string' ? (
              <p className="mt-0.5">
                {text.t('history.reason', { reason: event.metadata.reason })}
              </p>
            ) : null}
            <p className="mt-0.5 text-muted text-sm">
              {authorOf(event, text)}, <LocalTime value={event.createdAt} part="moment" />
            </p>
          </li>
        ))}
      </ol>
    </section>
  )
}
