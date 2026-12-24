'use client'

import {
  type BranchSummary,
  createUserBodySchema,
  type MemberView,
  ROLES,
  type Role,
  updateUserBodySchema,
} from '@ofix/shared'
import { useState } from 'react'
import { useForm } from '@/shared/actions/use-form'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { Dialog } from '@/shared/ui/dialog'
import { Choices, Field, Select } from '@/shared/ui/field'
import { ProblemNotice } from '@/shared/ui/notice'
import { useToast } from '@/shared/ui/toast'
import { addMember, changeMember } from '../actions'

interface Props {
  branches: BranchSummary[]
  onClose: () => void
}

/** The form sends an empty branch as text. For the API, that is "every branch". */
const complete = ({ branchId, ...values }: Record<string, unknown>) => ({
  ...values,
  branchId: branchId || null,
})

export function NewMemberButton({ branches }: { branches: BranchSummary[] }) {
  const { t } = useText()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button icon="plus" data-tour="new-member" onClick={() => setOpen(true)}>
        {t('team.new')}
      </Button>
      {open ? <NewMemberDialog branches={branches} onClose={() => setOpen(false)} /> : null}
    </>
  )
}

function NewMemberDialog({ branches, onClose }: Props) {
  const { t } = useText()
  const notify = useToast()
  const { form, busy, onSubmit, errorOf, general } = useForm({
    schema: createUserBodySchema,
    submit: addMember,
    done: () => {
      notify(t('team.added'))
      onClose()
    },
    complete,
  })
  return (
    <Dialog place="side" title={t('team.new')} onClose={onClose}>
      <form ref={form} onSubmit={onSubmit} noValidate className="flex flex-1 flex-col gap-5">
        <Field label={t('team.name')} name="name" autoComplete="off" error={errorOf('name')} />
        <Field
          label={t('team.email')}
          name="email"
          type="email"
          autoComplete="off"
          error={errorOf('email')}
        />
        <Field
          label={t('team.password')}
          hint={t('team.passwordHint')}
          name="password"
          type="password"
          autoComplete="new-password"
          error={errorOf('password')}
        />
        <Place branches={branches} first="ATTENDANT" branchId={null} />
        {general ? <ProblemNotice>{general}</ProblemNotice> : null}
        <Button type="submit" busy={busy} className="mt-auto w-full">
          {t('team.add')}
        </Button>
      </form>
    </Dialog>
  )
}

export function EditMemberDialog({ member, branches, onClose }: Props & { member: MemberView }) {
  const { t } = useText()
  const notify = useToast()
  const { form, busy, onSubmit, errorOf, general } = useForm({
    schema: updateUserBodySchema,
    submit: (body) => changeMember(member.id, body),
    done: () => {
      notify(t('team.saved'))
      onClose()
    },
    complete,
  })
  return (
    <Dialog place="side" title={member.name} hint={member.email} onClose={onClose}>
      <form ref={form} onSubmit={onSubmit} noValidate className="flex flex-1 flex-col gap-5">
        <Field
          label={t('team.name')}
          name="name"
          defaultValue={member.name}
          error={errorOf('name')}
        />
        <Place branches={branches} first={member.role} branchId={member.branchId} />
        {general ? <ProblemNotice>{general}</ProblemNotice> : null}
        <Button type="submit" busy={busy} className="mt-auto w-full">
          {t('action.save')}
        </Button>
      </form>
    </Dialog>
  )
}

interface PlaceProps {
  branches: BranchSummary[]
  first: Role
  branchId: string | null
}

/** What the person does and where. The sentence under each role says what it opens. */
function Place({ branches, first, branchId }: PlaceProps) {
  const { t } = useText()
  const [role, setRole] = useState<string>(first)
  return (
    <>
      <Choices
        label={t('team.role')}
        name="role"
        value={role}
        onChange={setRole}
        options={ROLES.map((value) => ({
          value,
          label: t(`role.${value}`),
          hint: t(`role.${value}.hint`),
        }))}
      />
      <Select
        label={t('team.branch')}
        hint={t('team.branchHint')}
        name="branchId"
        defaultValue={branchId ?? ''}
      >
        <option value="">{t('branch.all')}</option>
        {branches.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </Select>
    </>
  )
}
