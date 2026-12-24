import PATHS from '@/design/icons.json'

export type IconName = keyof typeof PATHS

interface Props {
  name: IconName
  /** Draws the line once, for a success the person has just reached. */
  drawn?: boolean
  className?: string
}

/** One set, one stroke weight. Always beside text, so it is hidden from screen readers. */
export function Icon({ name, drawn = false, className = 'size-5' }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 fill-none stroke-current ${className}`}
    >
      <path
        d={PATHS[name]}
        strokeWidth={name === 'check' ? 2.5 : 1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={drawn ? 1 : undefined}
        className={drawn ? 'draw-check' : undefined}
      />
    </svg>
  )
}
