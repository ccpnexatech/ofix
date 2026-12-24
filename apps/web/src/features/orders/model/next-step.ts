import {
  type AuthUser,
  canEditField,
  canQuote,
  canRoleExecuteAction,
  nextStatus,
  ORDER_ACTIONS,
  OrderAction,
  type OrderDetailView,
} from '@ofix/shared'

type Order = Pick<
  OrderDetailView,
  'status' | 'technicalDiagnosis' | 'assignedTechnician' | 'quotes'
>
type Person = Pick<AuthUser, 'id' | 'role'>

/** What this order needs now. "wait" is when it depends on someone else. */
export type Step =
  | 'assign'
  | 'startDiagnosis'
  | 'diagnose'
  | 'quote'
  | 'waitCustomer'
  | 'renewQuote'
  | 'startRepair'
  | 'markReady'
  | 'deliver'
  | 'delivered'
  | 'canceled'

export interface Guide {
  step: Step
  /** False when the step belongs to another person. */
  mine: boolean
  /** Sent by the main button. The others are done in a section of the page. */
  action: OrderAction | null
}

const MIN_DIAGNOSIS = 20

export function hasDiagnosis({ technicalDiagnosis }: Pick<Order, 'technicalDiagnosis'>): boolean {
  return (technicalDiagnosis ?? '').trim().length >= MIN_DIAGNOSIS
}

function stepOf(order: Order): Step {
  const quote = order.quotes[0]
  switch (order.status) {
    case 'RECEIVED':
      return order.assignedTechnician ? 'startDiagnosis' : 'assign'
    case 'IN_DIAGNOSIS':
      return hasDiagnosis(order) ? 'quote' : 'diagnose'
    case 'QUOTE_SENT':
      return quote?.status === 'SENT' ? 'waitCustomer' : 'renewQuote'
    case 'REJECTED':
      return 'renewQuote'
    case 'APPROVED':
      return 'startRepair'
    case 'IN_REPAIR':
      return 'markReady'
    case 'READY':
      return 'deliver'
    case 'DELIVERED':
      return 'delivered'
    case 'CANCELED':
      return 'canceled'
  }
}

const ACTION: Partial<Record<Step, OrderAction>> = {
  startDiagnosis: OrderAction.START_DIAGNOSIS,
  startRepair: OrderAction.START_REPAIR,
  markReady: OrderAction.MARK_READY,
  deliver: OrderAction.DELIVER,
}

const CLOSED: ReadonlySet<Step> = new Set(['waitCustomer', 'delivered', 'canceled'])

export const actorOf = (order: Order, { id, role }: Person) => ({
  role,
  isAssignedTechnician: order.assignedTechnician?.id === id,
})

/** One thing to do, chosen by the same rules of the API. */
export function guide(order: Order, person: Person): Guide {
  const step = stepOf(order)
  const action = ACTION[step] ?? null
  if (CLOSED.has(step)) return { step, mine: true, action: null }
  if (step === 'assign') return { step, mine: person.role !== 'TECHNICIAN', action: null }
  const needed = action ?? OrderAction.SEND_QUOTE
  return { step, action, mine: canRoleExecuteAction(actorOf(order, person), needed) }
}

/** Real actions that are not the main one: they stay in reach, and quiet. */
const ASIDE: readonly OrderAction[] = [
  OrderAction.APPROVE_QUOTE,
  OrderAction.REJECT_QUOTE,
  OrderAction.CANCEL,
]

export function otherActions(order: Order, person: Person): OrderAction[] {
  const answered = order.quotes[0]?.status !== 'SENT'
  return ORDER_ACTIONS.filter(
    (action) =>
      ASIDE.includes(action) &&
      nextStatus(order.status, action) !== undefined &&
      canRoleExecuteAction(actorOf(order, person), action) &&
      !(answered && action !== OrderAction.CANCEL),
  )
}

/** What each person may change in this order, at this step. */
export function permissions(order: Order, person: Person) {
  const counter = person.role !== 'TECHNICIAN'
  const technical = canRoleExecuteAction(actorOf(order, person), OrderAction.SEND_QUOTE)
  const open = canEditField('priority', order.status)
  return {
    assign: counter && open,
    schedule: counter && open,
    issue: counter && canEditField('reportedIssue', order.status),
    // The API also takes it before the start, but one thing at a time: first someone starts.
    diagnosis: technical && order.status === 'IN_DIAGNOSIS',
    quote: technical && canQuote(order.status),
    reopen: counter && order.status === 'DELIVERED',
  }
}

/** The smallest reason the API accepts, for each action that asks for one (RN-04 and RN-08). */
export const REASON_LENGTH: Partial<Record<OrderAction, number>> = { REJECT_QUOTE: 5, CANCEL: 10 }
