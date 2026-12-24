'use client'

import type { CustomerView } from '@ofix/shared'
import { useText } from '../text/text-provider'
import { Field, TextArea } from '../ui/field'

interface Props {
  errorOf: (name: string) => string | undefined
  customer?: CustomerView | undefined
  /** At the counter, only what is needed now. The rest can wait. */
  short?: boolean
  name?: string
  phone?: string
}

export function CustomerFields({ errorOf, customer, short = false, name = '', phone = '' }: Props) {
  const { t } = useText()
  const optional = t('field.optional')
  return (
    <>
      <Field
        label={t('customer.name')}
        name="name"
        autoComplete="off"
        defaultValue={customer?.name ?? name}
        error={errorOf('name')}
      />
      <Field
        label={t('customer.phone')}
        hint={t('customer.phoneHint')}
        name="phone"
        type="tel"
        autoComplete="off"
        defaultValue={customer?.phone ?? phone}
        error={errorOf('phone')}
      />
      <Field
        label={t('customer.email')}
        optional={optional}
        name="email"
        type="email"
        autoComplete="off"
        defaultValue={customer?.email ?? ''}
        error={errorOf('email')}
      />
      {short ? null : (
        <>
          <Field
            label={t('customer.document')}
            optional={optional}
            name="document"
            defaultValue={customer?.document ?? ''}
          />
          <Field
            label={t('customer.address')}
            optional={optional}
            name="address"
            defaultValue={customer?.address ?? ''}
          />
          <TextArea
            label={t('customer.notes')}
            optional={optional}
            name="notes"
            defaultValue={customer?.notes ?? ''}
          />
        </>
      )}
    </>
  )
}
