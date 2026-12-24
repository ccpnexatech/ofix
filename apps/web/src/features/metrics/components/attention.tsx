import type { OrderRowView } from '@ofix/shared'
import type { Text } from '@/design/text'
import { LinkButton } from '@/shared/ui/button'
import { LocalTime } from '@/shared/ui/local-time'

interface Props {
  late: number
  open: number
  /** The one that has waited the longest. */
  first: OrderRowView | undefined
  listHref: string
  text: Text
}

/** The first thing of the day: what is late and where to start. When nothing is, it says so. */
export function Attention({ late, open, first, listHref, text: { t } }: Props) {
  return (
    <section
      data-tour="attention"
      aria-labelledby="attention"
      className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 rounded-card bg-hero p-6 text-on-hero [--focus:var(--on-hero)] sm:p-8"
    >
      <div className="max-w-2xl">
        <h2 id="attention" className="font-semibold text-2xl sm:text-3xl">
          {late > 0 ? t('attention.late', { n: late }) : t('attention.fine')}
        </h2>
        {first ? (
          <p className="mt-3 text-lg">
            {t('attention.first', {
              device: `${first.equipment.brand} ${first.equipment.model}`,
              customer: first.customer.name,
            })}{' '}
            {first.promisedAt ? <LocalTime value={first.promisedAt} part="date" /> : null}.
          </p>
        ) : (
          <p className="mt-3 text-lg">{t('attention.open', { n: open })}</p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {first ? (
          <LinkButton look="accent" href={`/orders/${first.id}`}>
            {t('attention.start')}
          </LinkButton>
        ) : null}
        {late === 1 ? null : (
          <LinkButton
            look={first ? 'quiet' : 'accent'}
            href={listHref}
            className={first ? 'bg-hero-soft! text-on-hero! hover:opacity-90' : ''}
          >
            {first ? t('attention.all') : t('attention.bench')}
          </LinkButton>
        )}
      </div>
    </section>
  )
}
