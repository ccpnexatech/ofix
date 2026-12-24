import 'server-only'
import { refresh } from 'next/cache'
import type { Result } from '../http/request'
import type { Answer } from './use-send'

/** Gives the page the fresh data after a change, and the client only what it needs. */
export function answer<Data, Kept = null>(
  result: Result<Data>,
  keep: (data: Data) => Kept = () => null as Kept,
): Answer<Kept> {
  // Refused or not, what is on the screen may be old: someone else may have changed it.
  refresh()
  if (!result.ok) return { ok: false, message: result.message, fields: result.fields }
  return { ok: true, data: keep(result.data) }
}
