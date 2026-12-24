import Form from 'next/form'
import { Icon } from './icon'

interface Props {
  action: string
  label: string
  value: string
  /** Other filters of the address that the search keeps. */
  keep?: Record<string, string | undefined>
}

/** Searches with Enter and works before the scripts load. */
export function Search({ action, label, value, keep = {} }: Props) {
  return (
    <Form action={action} role="search" data-tour="search" className="relative w-full sm:max-w-sm">
      {Object.entries(keep).map(([name, kept]) =>
        kept ? <input key={name} type="hidden" name={name} value={kept} /> : null,
      )}
      <Icon
        name="search"
        className="pointer-events-none absolute top-3.5 left-4 size-5 text-muted"
      />
      <input
        key={value}
        type="search"
        name="q"
        defaultValue={value}
        aria-label={label}
        placeholder={label}
        className="min-h-12 w-full rounded-control bg-surface pr-4 pl-12 ring-1 ring-edge ring-inset transition-shadow placeholder:text-muted hover:ring-ink"
      />
    </Form>
  )
}
