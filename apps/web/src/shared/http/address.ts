export type Search = Record<string, string | string[] | undefined>

/** Reads one value of the address. Repeated and empty values do not exist for a screen. */
export function readValue(search: Search, name: string): string | undefined {
  const value = search[name]
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined
}

export function pageOf(search: Search): number {
  const page = Number(readValue(search, 'page') ?? 1)
  return Number.isInteger(page) && page > 0 ? page : 1
}

/** Writes an address without the empty values: "/orders?tab=ready". */
export function addressOf(
  path: string,
  values: Record<string, string | number | undefined>,
): string {
  const query = new URLSearchParams()
  for (const [name, value] of Object.entries(values)) {
    if (value !== undefined && value !== '') query.set(name, String(value))
  }
  const text = query.toString()
  return text ? `${path}?${text}` : path
}

/** Only a path of this website, so a link cannot send someone who signs in to another place. */
export function localPath(wanted: unknown, fallback = '/dashboard'): string {
  if (typeof wanted !== 'string' || !/^\/(?![/\\])[^\\\s]*$/.test(wanted)) return fallback
  return wanted.startsWith('/login') ? fallback : wanted
}
