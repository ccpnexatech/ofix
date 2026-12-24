import Link from 'next/link'
import type { ComponentProps } from 'react'
import { Icon, type IconName } from './icon'

/** One "action" or "accent" per section. Everything else is quiet. */
const LOOKS = {
  action: 'bg-action text-on-action hover:opacity-90',
  accent: 'bg-accent text-on-accent hover:opacity-90',
  quiet: 'bg-soft text-ink hover:bg-line',
  plain: 'text-muted hover:bg-soft hover:text-ink',
  danger: 'bg-danger-soft text-danger hover:opacity-80',
} as const

interface Look {
  look?: keyof typeof LOOKS
  icon?: IconName
}

const BASE =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-5 text-center font-semibold transition-[scale,opacity,background-color] active:scale-97 disabled:opacity-60 aria-busy:cursor-progress'

type ButtonProps = ComponentProps<'button'> & Look & { busy?: boolean }

export function Button({
  look = 'action',
  icon,
  busy = false,
  type = 'button',
  className = '',
  disabled,
  children,
  ...button
}: ButtonProps) {
  return (
    <button
      type={type}
      aria-busy={busy || undefined}
      disabled={disabled || busy}
      className={`${BASE} ${LOOKS[look]} ${className}`}
      {...button}
    >
      {icon ? <Icon name={icon} /> : null}
      {children}
    </button>
  )
}

/** Goes to another page. It looks like a button because it is the main step of the screen. */
export function LinkButton({
  look = 'action',
  icon,
  className = '',
  children,
  ...link
}: ComponentProps<typeof Link> & Look) {
  return (
    <Link className={`${BASE} ${LOOKS[look]} ${className}`} {...link}>
      {icon ? <Icon name={icon} /> : null}
      {children}
    </Link>
  )
}
