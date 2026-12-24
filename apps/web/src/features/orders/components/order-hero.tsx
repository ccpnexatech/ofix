'use client'

import type { MemberView, OrderDetailView } from '@ofix/shared'
import { useRouter } from 'next/navigation'
import { type MouseEvent, useState } from 'react'
import { useSend } from '@/shared/actions/use-send'
import { TrailLine } from '@/shared/orders/trail-line'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { Icon } from '@/shared/ui/icon'
import { ProblemNotice } from '@/shared/ui/notice'
import { useToast } from '@/shared/ui/toast'
import { moveOrder } from '../actions'
import type { Guide } from '../model/next-step'
import { AssignDialog } from './assign-dialog'
import { ReturnDialog } from './return-dialog'
import { ShareQuote } from './share-quote'

interface Props {
  order: OrderDetailView
  guide: Guide
  technicians: MemberView[]
  company: string
}

/**
 * The protagonist of the page: where the device is, what is missing and one button that does it.
 * Whoever opens an order never has to ask "and now?".
 */
export function OrderHero({ order, guide, technicians, company }: Props) {
  const text = useText()
  const { t } = text
  const sending = useSend()
  const { step, mine } = guide
  const names = {
    customer: order.customer.name.split(' ')[0] ?? '',
    technician: order.assignedTechnician?.name ?? t('order.technician').toLowerCase(),
  }
  // Each step has a sentence for who does it and another for who waits.
  const waitsFor =
    step === 'assign' || step === 'deliver' ? 'next.others.counter' : 'next.others.known'
  const hint = t(mine ? `next.${step}.hint` : waitsFor, names)

  return (
    <section
      data-tour="next-step"
      aria-labelledby="next-step"
      className="rounded-card bg-hero p-6 text-on-hero [--focus:var(--on-hero)] sm:p-8"
    >
      <TrailLine status={order.status} text={text} />
      <div className="mt-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
        <div className="min-w-0 max-w-xl">
          <h2 id="next-step" className="font-semibold text-2xl">
            {t(`next.${step}`, names)}
          </h2>
          <p className="mt-2 text-lg">{hint}</p>
        </div>
        <MainButton {...{ order, guide, technicians, company, sending }} />
      </div>
      {sending.problem ? (
        <div className="mt-6 rounded-control bg-surface text-ink">
          <ProblemNotice>{sending.problem.message}</ProblemNotice>
        </div>
      ) : null}
    </section>
  )
}

/** Without scripts the link still jumps. With them, the cursor is already where the writing starts. */
function goTo(target: string, event: MouseEvent) {
  const field = document.querySelector<HTMLElement>(`#${target} :is(textarea, input, button)`)
  if (!field) return
  event.preventDefault()
  document.getElementById(target)?.scrollIntoView()
  field.focus({ preventScroll: true })
}

interface MainProps extends Props {
  sending: ReturnType<typeof useSend>
}

/** At most one button, in the only accent color of the page. */
function MainButton({ order, guide, technicians, company, sending }: MainProps) {
  const { t } = useText()
  const notify = useToast()
  const { step, mine, action } = guide
  if (!mine) return null
  if (action) {
    const done = () => notify(t(`moved.${action}`))
    return (
      <Button
        look="accent"
        icon="check"
        busy={sending.busy}
        onClick={() => sending.send(() => moveOrder(order.id, action), done)}
      >
        {t(`action.${action}`)}
      </Button>
    )
  }
  if (step === 'assign') return <Assign order={order} technicians={technicians} />
  if (step === 'waitCustomer') return <ShareQuote order={order} company={company} />
  if (step === 'delivered') return <Return order={order} />
  if (step !== 'diagnose' && step !== 'quote' && step !== 'renewQuote') return null
  const target = step === 'diagnose' ? 'diagnosis' : 'quote'
  return (
    <a
      href={`#${target}`}
      onClick={(event) => goTo(target, event)}
      className="inline-flex min-h-12 items-center gap-2 rounded-control bg-accent px-5 font-semibold text-on-accent transition-[scale,opacity] hover:opacity-90 active:scale-97"
    >
      <Icon name="edit" />
      {t(`next.${step}.go`)}
    </a>
  )
}

function Assign({ order, technicians }: Pick<Props, 'order' | 'technicians'>) {
  const { t } = useText()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button look="accent" icon="team" onClick={() => setOpen(true)}>
        {t('next.assign.go')}
      </Button>
      {open ? (
        <AssignDialog order={order} technicians={technicians} onClose={() => setOpen(false)} />
      ) : null}
    </>
  )
}

function Return({ order }: Pick<Props, 'order'>) {
  const { t } = useText()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [now] = useState(() => new Date())
  const covered = order.warrantyUntil !== null && new Date(order.warrantyUntil) > now
  if (!covered) return null
  return (
    <>
      <Button look="accent" icon="undo" onClick={() => setOpen(true)}>
        {t('next.delivered.go')}
      </Button>
      {open ? (
        <ReturnDialog
          order={order}
          onClose={() => setOpen(false)}
          onReturned={(id) => router.push(`/orders/${id}`)}
        />
      ) : null}
    </>
  )
}
