'use client'

import { loginBodySchema } from '@ofix/shared'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useForm } from '@/shared/actions/use-form'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { Field } from '@/shared/ui/field'
import { ProblemNotice } from '@/shared/ui/notice'
import { signIn } from '../actions'

const SLOW_MS = 4_000

/** True when the answer takes long, so nobody thinks that it stopped. */
function useSlow(busy: boolean): boolean {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (!busy) return
    const timer = setTimeout(() => setSlow(true), SLOW_MS)
    return () => {
      clearTimeout(timer)
      setSlow(false)
    }
  }, [busy])
  return slow
}

export function LoginForm({ next }: { next: string }) {
  const { t } = useText()
  const router = useRouter()
  const { form, busy, onSubmit, errorOf, general, asked } = useForm({
    schema: loginBodySchema,
    submit: signIn,
    done: () => router.replace(next),
    complete: ({ tenantSlug, ...values }) => (tenantSlug ? { ...values, tenantSlug } : values),
  })

  const slow = useSlow(busy)

  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="space-y-5">
      <Field
        label={t('login.email')}
        name="email"
        type="email"
        autoComplete="username"
        error={errorOf('email')}
      />
      <Field
        label={t('login.password')}
        name="password"
        type="password"
        autoComplete="current-password"
        error={errorOf('password')}
      />
      {asked('tenantSlug') ? (
        <Field
          label={t('login.company')}
          hint={t('login.companyHint')}
          name="tenantSlug"
          autoCapitalize="none"
          error={errorOf('tenantSlug')}
        />
      ) : null}
      {general ? <ProblemNotice>{general}</ProblemNotice> : null}
      <Button type="submit" busy={busy} className="w-full">
        {t('login.submit')}
      </Button>
      <p role="status" className="text-muted text-sm">
        {slow ? t('login.waking') : ''}
      </p>
    </form>
  )
}
