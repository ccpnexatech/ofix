export const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

/** Always beside the name, so it is hidden from screen readers. */
export function Avatar({
  name,
  className = 'size-9 text-sm',
}: {
  name: string
  className?: string
}) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-chip bg-soft font-semibold text-ink ${className}`}
    >
      {initials(name)}
    </span>
  )
}
