import type { Text } from '@/design/text'
import { Icon } from '@/shared/ui/icon'
import { changeOf, directionOf, type Kpi } from '../model'

const LOOKS = {
  better: { icon: 'check', look: 'font-semibold text-action' },
  worse: { icon: 'alert', look: 'font-semibold text-danger' },
  same: { icon: 'dot', look: 'text-muted' },
  unknown: { icon: 'dot', look: 'text-muted' },
} as const

/** Number and comparison. Better or worse has an icon and words, never color alone. */
export function KpiCard({ kpi, text }: { kpi: Kpi; text: Text }) {
  const { icon, look } = LOOKS[directionOf(kpi)]
  return (
    <article className="rounded-card border border-line bg-surface p-4 sm:p-6">
      <h3 className="text-muted">{text.t(`kpi.${kpi.id}`)}</h3>
      <p className="mt-2 font-display font-semibold text-2xl tabular-nums tracking-tight">
        {kpi.current === null ? text.t('metrics.nothing') : text.short(kpi.current, kpi.unit)}
      </p>
      <p className={`mt-3 flex items-start gap-1.5 text-sm ${look}`}>
        <Icon name={icon} className="mt-0.5 size-4" />
        {changeOf(kpi, text)}
      </p>
    </article>
  )
}
