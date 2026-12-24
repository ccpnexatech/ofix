'use client'

import { type CustomerView, createEquipmentBodySchema, type EquipmentView } from '@ofix/shared'
import { useEffect, useState } from 'react'
import { useForm } from '@/shared/actions/use-form'
import { EquipmentFields } from '@/shared/customers/equipment-fields'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { Icon } from '@/shared/ui/icon'
import { ProblemNotice } from '@/shared/ui/notice'
import { addEquipment, readEquipments } from '../actions'

interface Props {
  customer: CustomerView
  onChosen: (equipment: EquipmentView) => void
}

export function EquipmentStep({ customer, onChosen }: Props) {
  const { t } = useText()
  const [known, setKnown] = useState<EquipmentView[] | null>(null)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    let current = true
    readEquipments(customer.id)
      .catch(() => [])
      .then((equipments) => current && setKnown(equipments))
    return () => {
      current = false
    }
  }, [customer.id])

  if (known === null)
    return (
      <div role="status" aria-label={t('page.loading')} className="skeleton h-40 rounded-control" />
    )
  if (adding || known.length === 0) {
    return (
      <NewEquipment
        customerId={customer.id}
        onAdded={onChosen}
        onBack={known.length > 0 ? () => setAdding(false) : null}
      />
    )
  }
  return (
    <>
      <h2 className="font-semibold text-xl">{t('wizard.device')}</h2>
      <ul className="-mx-3 mt-4">
        {known.map((equipment) => (
          <li key={equipment.id}>
            <button
              type="button"
              onClick={() => onChosen(equipment)}
              className="flex min-h-14 w-full items-center gap-4 rounded-control px-3 text-left transition-colors hover:bg-soft"
            >
              <span className="min-w-0 flex-1">
                <strong className="block font-semibold">
                  {equipment.type} {equipment.brand} {equipment.model}
                </strong>
                {equipment.serialNumber ? (
                  <span className="text-muted text-sm">
                    {t('device.serialOf', { serial: equipment.serialNumber })}
                  </span>
                ) : null}
              </span>
              <Icon name="chevron" className="size-5 text-muted" />
            </button>
          </li>
        ))}
      </ul>
      <Button look="quiet" icon="plus" onClick={() => setAdding(true)} className="mt-4">
        {t('device.add')}
      </Button>
    </>
  )
}

interface NewProps {
  customerId: string
  onAdded: (equipment: EquipmentView) => void
  onBack: (() => void) | null
}

function NewEquipment({ customerId, onAdded, onBack }: NewProps) {
  const { t } = useText()
  const { form, busy, onSubmit, errorOf, general } = useForm({
    schema: createEquipmentBodySchema,
    submit: (body) => addEquipment(customerId, body),
    done: onAdded,
  })
  return (
    <form ref={form} onSubmit={onSubmit} noValidate className="space-y-5">
      <h2 className="font-semibold text-xl">{t('wizard.device')}</h2>
      <EquipmentFields errorOf={errorOf} />
      {general ? <ProblemNotice>{general}</ProblemNotice> : null}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" busy={busy}>
          {t('wizard.saveAndNext')}
        </Button>
        {onBack ? (
          <Button look="plain" onClick={onBack}>
            {t('action.back')}
          </Button>
        ) : null}
      </div>
    </form>
  )
}
