'use client'

import { type CustomerView, createCustomerBodySchema } from '@ofix/shared'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useForm } from '@/shared/actions/use-form'
import { CustomerFields } from '@/shared/customers/customer-fields'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { Dialog } from '@/shared/ui/dialog'
import { ProblemNotice } from '@/shared/ui/notice'
import { useToast } from '@/shared/ui/toast'
import { saveCustomer } from '../actions'

/** Without a customer it adds one, and then opens the page of the new customer. */
export function CustomerButton({ customer }: { customer?: CustomerView }) {
  const { t } = useText()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button
        look={customer ? 'quiet' : 'action'}
        icon={customer ? 'edit' : 'plus'}
        data-tour={customer ? 'edit-customer' : 'new-customer'}
        onClick={() => setOpen(true)}
      >
        {t(customer ? 'customer.edit' : 'customer.new')}
      </Button>
      {open ? <CustomerDialog customer={customer} onClose={() => setOpen(false)} /> : null}
    </>
  )
}

function CustomerDialog({
  customer,
  onClose,
}: {
  customer: CustomerView | undefined
  onClose: () => void
}) {
  const { t } = useText()
  const router = useRouter()
  const notify = useToast()
  const { form, busy, onSubmit, errorOf, general } = useForm({
    schema: createCustomerBodySchema,
    submit: (body) => saveCustomer(customer?.id ?? null, body),
    done: (id) => {
      notify(t('customer.saved'))
      onClose()
      if (!customer) router.push(`/customers/${id}`)
    },
  })

  return (
    <Dialog place="side" title={t(customer ? 'customer.edit' : 'customer.new')} onClose={onClose}>
      <form ref={form} onSubmit={onSubmit} noValidate className="flex flex-1 flex-col gap-5">
        <CustomerFields customer={customer} errorOf={errorOf} />
        {general ? <ProblemNotice>{general}</ProblemNotice> : null}
        <Button type="submit" busy={busy} className="mt-auto w-full">
          {t('action.save')}
        </Button>
      </form>
    </Dialog>
  )
}
