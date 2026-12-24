'use client'

import type { EquipmentView } from '@ofix/shared'
import { useText } from '../text/text-provider'
import { Field } from '../ui/field'

interface Props {
  errorOf: (name: string) => string | undefined
  equipment?: EquipmentView | undefined
}

export function EquipmentFields({ errorOf, equipment }: Props) {
  const { t } = useText()
  return (
    <>
      <Field
        label={t('device.type')}
        hint={t('device.typeHint')}
        name="type"
        defaultValue={equipment?.type}
        error={errorOf('type')}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label={t('device.brand')}
          name="brand"
          defaultValue={equipment?.brand}
          error={errorOf('brand')}
        />
        <Field
          label={t('device.model')}
          name="model"
          defaultValue={equipment?.model}
          error={errorOf('model')}
        />
      </div>
      <Field
        label={t('device.serial')}
        optional={t('field.optional')}
        name="serialNumber"
        defaultValue={equipment?.serialNumber ?? ''}
      />
    </>
  )
}
