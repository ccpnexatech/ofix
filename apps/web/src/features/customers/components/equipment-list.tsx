'use client'

import { createEquipmentBodySchema, type EquipmentView } from '@ofix/shared'
import { useState } from 'react'
import { useForm } from '@/shared/actions/use-form'
import { EquipmentFields } from '@/shared/customers/equipment-fields'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { CARD } from '@/shared/ui/card'
import { Dialog } from '@/shared/ui/dialog'
import { Icon } from '@/shared/ui/icon'
import { ProblemNotice } from '@/shared/ui/notice'
import { useToast } from '@/shared/ui/toast'
import { saveEquipment } from '../actions'

interface Props {
  customerId: string
  equipments: EquipmentView[]
  canWrite: boolean
}

export function EquipmentList({ customerId, equipments, canWrite }: Props) {
  const { t } = useText()
  const [open, setOpen] = useState<EquipmentView | 'new' | null>(null)
  return (
    <section aria-labelledby="devices" data-tour="devices" className={CARD}>
      <h2 id="devices" className="font-semibold text-lg">
        {t('device.title')}
      </h2>
      {equipments.length === 0 ? <p className="mt-2 text-muted">{t('device.none')}</p> : null}
      <ul className="mt-4 divide-y divide-line">
        {equipments.map((equipment) => {
          const name = `${equipment.type} ${equipment.brand} ${equipment.model}`
          return (
            <li key={equipment.id} className="flex items-center justify-between gap-3 py-2">
              <span>
                {name}
                {equipment.serialNumber ? (
                  <span className="block text-muted text-sm">
                    {t('device.serialOf', { serial: equipment.serialNumber })}
                  </span>
                ) : null}
              </span>
              {canWrite ? (
                <button
                  type="button"
                  aria-label={t('device.edit', { name })}
                  title={t('device.edit', { name })}
                  onClick={() => setOpen(equipment)}
                  className="-mr-2 grid size-11 shrink-0 place-items-center rounded-control text-muted transition-colors hover:bg-soft hover:text-ink"
                >
                  <Icon name="edit" />
                </button>
              ) : null}
            </li>
          )
        })}
      </ul>
      {canWrite ? (
        <Button look="quiet" icon="plus" onClick={() => setOpen('new')} className="mt-4">
          {t('device.add')}
        </Button>
      ) : null}
      {open ? (
        <EquipmentDialog
          customerId={customerId}
          equipment={open === 'new' ? undefined : open}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </section>
  )
}

interface DialogProps {
  customerId: string
  equipment: EquipmentView | undefined
  onClose: () => void
}

function EquipmentDialog({ customerId, equipment, onClose }: DialogProps) {
  const { t } = useText()
  const notify = useToast()
  const { form, busy, onSubmit, errorOf, general } = useForm({
    schema: createEquipmentBodySchema,
    submit: (body) => saveEquipment(customerId, equipment?.id ?? null, body),
    done: () => {
      notify(t('device.saved'))
      onClose()
    },
  })
  return (
    <Dialog title={t(equipment ? 'device.change' : 'device.add')} onClose={onClose}>
      <form ref={form} onSubmit={onSubmit} noValidate className="space-y-5">
        <EquipmentFields equipment={equipment} errorOf={errorOf} />
        {general ? <ProblemNotice>{general}</ProblemNotice> : null}
        <Button type="submit" busy={busy} className="w-full">
          {t('action.save')}
        </Button>
      </form>
    </Dialog>
  )
}
