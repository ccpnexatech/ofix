'use client'

import { type FormEvent, useEffect, useRef, useState } from 'react'
import { z } from 'zod'
import type { MessageKey } from '@/design/text'
import { useText } from '../text/text-provider'
import { type Answer, useSend } from './use-send'

type Problems = Record<string, string[] | undefined>

/**
 * A form that keeps what was typed when something fails, shows each problem in its field and takes the
 * focus to the first one. The schema is the same that the API uses.
 */
export function useForm<Schema extends z.ZodType, Data>(options: {
  schema: Schema
  submit: (value: z.output<Schema>) => Promise<Answer<Data>>
  done: (data: Data) => void
  /** For values that are not in a field. */
  complete?: (values: Record<string, unknown>) => unknown
}) {
  const { t } = useText()
  const form = useRef<HTMLFormElement>(null)
  const { busy, problem, send } = useSend()
  const [local, setLocal] = useState<Problems>({})
  const fields: Problems = { ...problem?.fields, ...local }
  /** Fields the server has asked for. They stay on the screen after the first time. */
  const requested = useRef(new Set<string>())
  for (const name of Object.keys(problem?.fields ?? {})) requested.current.add(name)

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when a new list of problems arrives
  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus()
  }, [local, problem])

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const typed = Object.fromEntries(new FormData(event.currentTarget))
    const parsed = options.schema.safeParse(options.complete ? options.complete(typed) : typed)
    if (!parsed.success) return setLocal(z.flattenError(parsed.error).fieldErrors)
    setLocal({})
    send(() => options.submit(parsed.data), options.done)
  }

  /** The schema gives a short key, such as "phone". The sentence is in the language files. */
  function errorOf(name: string): string | undefined {
    const key = fields[name]?.[0]
    if (!key) return undefined
    return t.has(`field.${key}`) ? t(`field.${key}` as MessageKey) : t('field.invalid')
  }

  const general = problem && Object.keys(problem.fields).length === 0 ? problem.message : null
  const asked = (name: string) => requested.current.has(name)
  return { form, busy, onSubmit, errorOf, general, asked }
}
