'use client'

import { type CustomerView, createCustomerBodySchema } from '@ofix/shared'
import { useEffect, useState } from 'react'
import { useForm } from '@/shared/actions/use-form'
import { CustomerFields } from '@/shared/customers/customer-fields'
import { useText } from '@/shared/text/text-provider'
import { Avatar } from '@/shared/ui/avatar'
import { Button } from '@/shared/ui/button'
import { Field } from '@/shared/ui/field'
import { Icon } from '@/shared/ui/icon'
import { ProblemNotice } from '@/shared/ui/notice'
import { addCustomer, findCustomers } from '../actions'

const WAIT_MS = 250

/** Searches while the person types. If the customer is new, the name typed is not lost. */
export function CustomerStep({ onChosen }: { onChosen: (customer: CustomerView) => void }) {
  const { t } = useText()
  const [search, setSearch] = useState('')
  const [found, setFound] = useState<CustomerView[] | null>(null)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    let current = true
    const timer = setTimeout(async () => {
      const customers = await findCustomers(search.trim()).catch(() => [])
      // An older answer never replaces a newer one.
      if (current) setFound(customers)
    }, WAIT_MS)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [search])

  if (adding)
    return <NewCustomer name={search} onAdded={onChosen} onBack={() => setAdding(false)} />

  return (
    <>
      <h2 className="font-semibold text-xl">{t('wizard.customer')}</h2>
      <div className="mt-5">
        <Field
          label={t('wizard.search')}
          hint={t('wizard.searchHint')}
          type="search"
          autoComplete="off"
          autoFocus
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      <ul aria-live="polite" className="-mx-3 mt-4">
        {found?.map((customer) => (
          <li key={customer.id}>
            <button
              type="button"
              onClick={() => onChosen(customer)}
              className="flex min-h-14 w-full items-center gap-4 rounded-control px-3 text-left transition-colors hover:bg-soft"
            >
              <Avatar name={customer.name} />
              <span className="min-w-0 flex-1">
                <strong className="block truncate font-semibold">{customer.name}</strong>
                <span className="text-muted text-sm tabular-nums">{customer.phone}</span>
              </span>
              <Icon name="chevron" className="size-5 text-muted" />
            </button>
          </li>
        ))}
        {found?.length === 0 ? (
          <li className="px-3 py-2 text-muted">{t('wizard.nobody')}</li>
        ) : null}
      </ul>
      <Button look="quiet" icon="plus" onClick={() => setAdding(true)} className="mt-4">
        {t('customer.add')}
      </Button>
    </>
  )
}

interface NewProps {
  name: string
  onAdded: (customer: CustomerView) => void
  onBack: () => void
}

function NewCustomer({ name, onAdded, onBack }: NewProps) {
  const { t } = useText()
  const { form, busy, onSubmit, errorOf, general } = useForm({
    schema: createCustomerBodySchema,
    submit: addCustomer,
    done: onAdded,
  })
  // What was searched is not typed again: with a letter it is a name, and without it is a phone.
  const known = /\p{L}/u.test(name) ? { name } : { phone: name }
  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="space-y-5">
      <h2 className="font-semibold text-xl">{t('customer.new')}</h2>
      <CustomerFields short {...known} errorOf={errorOf} />
      {general ? <ProblemNotice>{general}</ProblemNotice> : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" busy={busy}>
          {t('wizard.saveAndNext')}
        </Button>
        <Button look="plain" onClick={onBack}>
          {t('action.back')}
        </Button>
      </div>
    </form>
  )
}
