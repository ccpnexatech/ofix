'use client'

import { type MemberView, type OrderDetailView, PRIORITIES, type Priority } from '@ofix/shared'
import Link from 'next/link'
import { useState } from 'react'
import { useSend } from '@/shared/actions/use-send'
import { useText } from '@/shared/text/text-provider'
import { Avatar } from '@/shared/ui/avatar'
import { Button } from '@/shared/ui/button'
import { CARD } from '@/shared/ui/card'
import { Dialog } from '@/shared/ui/dialog'
import { Choices, Field } from '@/shared/ui/field'
import { Icon } from '@/shared/ui/icon'
import { LocalTime } from '@/shared/ui/local-time'
import { ProblemNotice } from '@/shared/ui/notice'
import { useToast } from '@/shared/ui/toast'
import { changeOrder } from '../actions'
import { endOfDay, toDateInput } from '../model/dates'
import { AssignDialog } from './assign-dialog'

interface Props {
  order: OrderDetailView
  late: boolean
  technicians: MemberView[]
  can: { assign: boolean; schedule: boolean }
}

/** Who, where and until when. Each line that can change has its button beside it. */
export function OrderFacts({ order, late, technicians, can }: Props) {
  const { t } = useText()
  const [open, setOpen] = useState<'assign' | 'schedule' | null>(null)
  const { customer, equipment, branch, assignedTechnician, promisedAt, warrantyUntil } = order

  return (
    <section aria-labelledby="facts" data-tour="facts" className={CARD}>
      <h2 id="facts" className="sr-only">
        {t('order.facts')}
      </h2>
      <dl className="space-y-6">
        <Fact label={t('order.customer')}>
          <Link
            href={`/customers/${customer.id}`}
            className="font-semibold underline-offset-4 hover:underline"
          >
            {customer.name}
          </Link>
          <a
            href={`tel:${customer.phone.replaceAll(/[^\d+]/g, '')}`}
            className="mt-1 flex min-h-11 w-fit items-center gap-2 rounded-control text-muted hover:text-ink"
          >
            <Icon name="phone" />
            <span className="tabular-nums">{customer.phone}</span>
          </a>
        </Fact>
        <Fact
          label={t('order.device')}
        >{`${equipment.type} ${equipment.brand} ${equipment.model}`}</Fact>
        <Fact
          label={t('order.technician')}
          button={
            can.assign && assignedTechnician
              ? { label: t('order.changeTechnician'), run: () => setOpen('assign') }
              : null
          }
        >
          {assignedTechnician ? (
            <span className="flex items-center gap-3">
              <Avatar name={assignedTechnician.name} className="size-8 text-xs" />
              {assignedTechnician.name}
            </span>
          ) : (
            t('order.nobody')
          )}
        </Fact>
        <Fact
          label={t('order.promise')}
          button={
            can.schedule
              ? { label: t('order.changePromise'), run: () => setOpen('schedule') }
              : null
          }
        >
          <span className={`flex items-center gap-2 ${late ? 'font-semibold text-danger' : ''}`}>
            {late ? <Icon name="alert" /> : null}
            {promisedAt ? <LocalTime value={promisedAt} part="date" /> : t('order.noPromise')}
          </span>
          <span className="block text-muted text-sm">
            {t('order.priority', { priority: t(`priority.${order.priority}`).toLowerCase() })}
          </span>
        </Fact>
        {warrantyUntil ? (
          <Fact label={t('order.warranty')}>
            <LocalTime value={warrantyUntil} part="date" />
          </Fact>
        ) : null}
        <Fact label={t('order.branch')}>{branch.name}</Fact>
      </dl>
      {open === 'assign' ? (
        <AssignDialog order={order} technicians={technicians} onClose={() => setOpen(null)} />
      ) : null}
      {open === 'schedule' ? <ScheduleDialog order={order} onClose={() => setOpen(null)} /> : null}
    </section>
  )
}

interface FactProps {
  label: string
  button?: { label: string; run: () => void } | null
  children: React.ReactNode
}

function Fact({ label, button, children }: FactProps) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <dt className="text-muted text-sm">{label}</dt>
        <dd className="mt-1">{children}</dd>
      </div>
      {button ? (
        <button
          type="button"
          aria-label={button.label}
          title={button.label}
          onClick={button.run}
          className="-mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-control text-muted transition-colors hover:bg-soft hover:text-ink"
        >
          <Icon name="edit" />
        </button>
      ) : null}
    </div>
  )
}

function ScheduleDialog({ order, onClose }: { order: OrderDetailView; onClose: () => void }) {
  const { t } = useText()
  const notify = useToast()
  const { busy, problem, send } = useSend()
  const [priority, setPriority] = useState<Priority>(order.priority)
  const [day, setDay] = useState(order.promisedAt ? toDateInput(order.promisedAt) : '')

  function save() {
    const before = {
      priority: order.priority,
      promisedAt: order.promisedAt ? new Date(order.promisedAt) : null,
    }
    const undo = () => send(() => changeOrder(order.id, before))
    send(
      () => changeOrder(order.id, { priority, promisedAt: day ? endOfDay(day) : null }),
      () => {
        notify(t('order.promiseSaved'), undo)
        onClose()
      },
    )
  }

  return (
    <Dialog title={t('order.changePromise')} onClose={onClose}>
      <div className="space-y-6">
        <Field
          label={t('order.promise')}
          optional={t('field.optional')}
          type="date"
          value={day}
          onChange={(event) => setDay(event.target.value)}
        />
        <Choices
          label={t('order.priorityLabel')}
          name="priority"
          value={priority}
          onChange={(value) => setPriority(value as Priority)}
          options={PRIORITIES.map((value) => ({ value, label: t(`priority.${value}`) }))}
        />
        {problem ? <ProblemNotice>{problem.message}</ProblemNotice> : null}
        <Button busy={busy} onClick={save} className="w-full">
          {t('action.save')}
        </Button>
      </div>
    </Dialog>
  )
}
