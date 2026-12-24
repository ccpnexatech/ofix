import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { readCustomer } from '@/features/orders/api'
import { Wizard } from '@/features/orders/components/wizard'
import { loadBranches } from '@/shared/branches/read'
import { readValue } from '@/shared/http/address'
import { readSession } from '@/shared/session/read'
import { readText } from '@/shared/text/server'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await readText()
  return { title: t('orders.new') }
}

export default async function NewOrderPage({ searchParams }: PageProps<'/orders/new'>) {
  const [{ user }, branches, search, { t }] = await Promise.all([
    readSession(),
    loadBranches(),
    searchParams,
    readText(),
  ])
  if (user.role === 'TECHNICIAN') notFound()
  const customerId = readValue(search, 'customerId')
  const customer = customerId ? await readCustomer(customerId) : null

  return (
    <>
      <h1 className="sr-only">{t('orders.new')}</h1>
      <Wizard
        branches={branches}
        branchId={user.branchId}
        customer={customer?.ok ? customer.data : null}
      />
    </>
  )
}
