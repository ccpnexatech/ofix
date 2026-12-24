'use client'

import { type BranchSummary, createBranchBodySchema } from '@ofix/shared'
import { useState } from 'react'
import { useForm } from '@/shared/actions/use-form'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { Dialog } from '@/shared/ui/dialog'
import { Field } from '@/shared/ui/field'
import { Icon } from '@/shared/ui/icon'
import { ProblemNotice } from '@/shared/ui/notice'
import { useToast } from '@/shared/ui/toast'
import { saveBranch } from '../actions'

export function BranchButton({ branch }: { branch?: BranchSummary }) {
  const { t } = useText()
  const [open, setOpen] = useState(false)
  return (
    <>
      {branch ? (
        <button
          type="button"
          aria-label={t('branch.editName', { name: branch.name })}
          title={t('branch.editName', { name: branch.name })}
          onClick={() => setOpen(true)}
          className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-control text-muted transition-colors hover:bg-soft hover:text-ink"
        >
          <Icon name="edit" />
        </button>
      ) : (
        <Button icon="plus" data-tour="new-branch" onClick={() => setOpen(true)}>
          {t('branch.new')}
        </Button>
      )}
      {open ? <BranchDialog branch={branch} onClose={() => setOpen(false)} /> : null}
    </>
  )
}

function BranchDialog({
  branch,
  onClose,
}: {
  branch: BranchSummary | undefined
  onClose: () => void
}) {
  const { t } = useText()
  const notify = useToast()
  const optional = t('field.optional')
  const { form, busy, onSubmit, errorOf, general } = useForm({
    schema: createBranchBodySchema,
    submit: (body) => saveBranch(branch?.id ?? null, body),
    done: () => {
      notify(t('branch.saved'))
      onClose()
    },
  })

  return (
    <Dialog place="side" title={t(branch ? 'branch.edit' : 'branch.new')} onClose={onClose}>
      <form ref={form} onSubmit={onSubmit} noValidate className="flex flex-1 flex-col gap-5">
        <Field
          label={t('branch.name')}
          name="name"
          defaultValue={branch?.name}
          error={errorOf('name')}
        />
        <Field
          label={t('branch.address')}
          name="address"
          defaultValue={branch?.address}
          error={errorOf('address')}
        />
        <div className="grid grid-cols-[1fr_5.5rem] gap-3">
          <Field
            label={t('branch.city')}
            name="city"
            defaultValue={branch?.city}
            error={errorOf('city')}
          />
          <Field
            label={t('branch.state')}
            name="state"
            maxLength={2}
            autoCapitalize="characters"
            defaultValue={branch?.state}
            error={errorOf('state')}
          />
        </div>
        <Field
          label={t('branch.phone')}
          optional={optional}
          name="phone"
          type="tel"
          defaultValue={branch?.phone ?? ''}
          error={errorOf('phone')}
        />
        <Field
          label={t('branch.zip')}
          optional={optional}
          name="zipCode"
          inputMode="numeric"
          defaultValue={branch?.zipCode ?? ''}
          error={errorOf('zipCode')}
        />
        <fieldset>
          <legend className="font-semibold">{t('branch.onMap')}</legend>
          <p className="mt-1 mb-4 text-muted text-sm">{t('branch.onMapHint')}</p>
          <div className="grid grid-cols-2 gap-3">
            <Field
              label={t('branch.latitude')}
              name="latitude"
              inputMode="text"
              defaultValue={branch?.latitude ?? ''}
              error={errorOf('latitude')}
            />
            <Field
              label={t('branch.longitude')}
              name="longitude"
              inputMode="text"
              defaultValue={branch?.longitude ?? ''}
              error={errorOf('longitude')}
            />
          </div>
        </fieldset>
        {general ? <ProblemNotice>{general}</ProblemNotice> : null}
        <Button type="submit" busy={busy} className="mt-auto w-full">
          {t('action.save')}
        </Button>
      </form>
    </Dialog>
  )
}
