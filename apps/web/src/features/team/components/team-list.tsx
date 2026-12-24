'use client'

import type { BranchSummary, MemberView } from '@ofix/shared'
import { useState } from 'react'
import { useSend } from '@/shared/actions/use-send'
import { useText } from '@/shared/text/text-provider'
import { Avatar } from '@/shared/ui/avatar'
import { Button } from '@/shared/ui/button'
import { ProblemNotice } from '@/shared/ui/notice'
import { useToast } from '@/shared/ui/toast'
import { changeMember } from '../actions'
import { EditMemberDialog } from './member-dialog'

interface Props {
  team: MemberView[]
  branches: BranchSummary[]
  /** Nobody turns off their own access by accident. */
  myId: string
}

export function TeamList({ team, branches, myId }: Props) {
  const { t } = useText()
  const notify = useToast()
  const { busy, problem, send } = useSend()
  const [editing, setEditing] = useState<MemberView | null>(null)

  function setAccess({ id, name }: MemberView, isActive: boolean) {
    send(
      () => changeMember(id, { isActive }),
      () =>
        notify(t(isActive ? 'team.turnedOn' : 'team.turnedOff', { name }), () =>
          send(() => changeMember(id, { isActive: !isActive })),
        ),
    )
  }

  return (
    <>
      {problem ? (
        <div className="mb-5">
          <ProblemNotice>{problem.message}</ProblemNotice>
        </div>
      ) : null}
      <ul
        data-tour="team-list"
        className="divide-y divide-line overflow-hidden rounded-card border border-line bg-surface"
      >
        {team.map((member) => (
          <li key={member.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:px-6">
            <Avatar name={member.name} />
            <div className="min-w-48 flex-1">
              <p className={`font-semibold ${member.isActive ? '' : 'text-muted'}`}>
                {member.name}
                {member.isActive ? null : <span className="font-normal"> ({t('team.off')})</span>}
              </p>
              <p className="text-muted text-sm">
                {t(`role.${member.role}`)}, {member.branch?.name ?? t('branch.all').toLowerCase()}
              </p>
            </div>
            <div className="flex gap-1">
              <Button look="quiet" onClick={() => setEditing(member)}>
                {t('action.change')}
                <span className="sr-only"> {member.name}</span>
              </Button>
              {member.id === myId ? null : (
                <Button
                  look="plain"
                  disabled={busy}
                  onClick={() => setAccess(member, !member.isActive)}
                >
                  {t(member.isActive ? 'team.turnOff' : 'team.turnOn')}
                  <span className="sr-only"> {member.name}</span>
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {editing ? (
        <EditMemberDialog member={editing} branches={branches} onClose={() => setEditing(null)} />
      ) : null}
    </>
  )
}
