import { Icon, type IconName } from './icon'

export type Tone = 'good' | 'waiting' | 'bad' | 'quiet'

const LOOKS: Record<Tone, { icon: IconName; look: string }> = {
  good: { icon: 'check', look: 'bg-soft text-ink' },
  waiting: { icon: 'clock', look: 'bg-accent-soft text-ink' },
  bad: { icon: 'alert', look: 'bg-danger-soft text-danger' },
  quiet: { icon: 'dot', look: 'bg-soft text-muted' },
}

/** Icon and word, so the meaning never depends on color. */
export function Status({ tone, children }: { tone: Tone; children: string }) {
  const { icon, look } = LOOKS[tone]
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-chip px-2.5 py-1 font-medium text-sm ${look}`}
    >
      <Icon name={icon} className="size-4" />
      {children}
    </span>
  )
}
