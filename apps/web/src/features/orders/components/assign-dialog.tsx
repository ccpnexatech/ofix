'use client'

import type { MemberView, OrderDetailView } from '@ofix/shared'
import { useSend } from '@/shared/actions/use-send'
import { useText } from '@/shared/text/text-provider'
import { Avatar } from '@/shared/ui/avatar'
import { Dialog } from '@/shared/ui/dialog'
import { ProblemNotice } from '@/shared/ui/notice'
import { useToast } from '@/shared/ui/toast'
import { assignTechnician } from '../actions'

interface Props {
  order: OrderDetailView
  technicians: MemberView[]
  onClose: () => void
}

/** One touch on the name and it is done. It can be undone while there was someone before. */
export function AssignDialog({ order, technicians, onClose }: Props) {
  const { t } = useText()
  const notify = useToast()
  const { busy, problem, send } = useSend()
  const before = order.assignedTechnician

  function choose({ id, name }: MemberView) {
    const undo = before ? () => send(() => assignTechnician(order.id, before.id)) : undefined
    send(
      () => assignTechnician(order.id, id),
      () => {
        notify(t('assign.done', { name }), undo)
        onClose()
      },
    )
  }

  return (
    <Dialog title={t('assign.title')} hint={t('assign.hint')} onClose={onClose}>
      {technicians.length === 0 ? <p className="text-muted">{t('assign.empty')}</p> : null}
      <ul className="-mx-3 space-y-1">
        {technicians.map((person) => (
          <li key={person.id}>
            <button
              type="button"
              disabled={busy || person.id === before?.id}
              onClick={() => choose(person)}
              className="flex min-h-14 w-full items-center gap-4 rounded-control px-3 text-left transition-colors hover:bg-soft disabled:opacity-60"
            >
              <Avatar name={person.name} />
              <span>
                <strong className="block font-semibold">{person.name}</strong>
                <span className="text-muted text-sm">
                  {person.id === before?.id
                    ? t('assign.current')
                    : (person.branch?.name ?? t('branch.all'))}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {problem ? <ProblemNotice>{problem.message}</ProblemNotice> : null}
    </Dialog>
  )
}
