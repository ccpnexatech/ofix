import type { Role } from '@ofix/shared'
import type { MessageKey, Text } from '@/design/text'
import type { ScreenTour } from '@/shared/tour/guided-tour'

type Step = `${string}`
interface Plan {
  /** Saved in the account of who finished it, so it never changes. */
  id: string
  path: string
  steps: readonly Step[]
  roles?: readonly Role[]
}

/**
 * The step by step of each screen (spec 009). A step is the data-tour of an element, and its words are in
 * the language files. A step whose element is not on the screen is left out, so each role sees its own tour.
 */
export const PLANS = [
  {
    id: 'dashboard',
    path: '/dashboard',
    steps: ['attention', 'kpis', 'steps', 'branch-picker', 'insights', 'fia'],
  },
  { id: 'order-new', path: '/orders/new', steps: ['wizard-steps', 'wizard-question'] },
  {
    id: 'order-detail',
    path: '/orders/*',
    steps: ['next-step', 'diagnosis', 'quote', 'facts', 'history', 'other-actions'],
  },
  {
    id: 'orders-list',
    path: '/orders',
    steps: ['tabs', 'search', 'filters', 'order-list', 'new-order'],
  },
  { id: 'customers', path: '/customers', steps: ['search', 'customer-list', 'new-customer'] },
  { id: 'customer-detail', path: '/customers/*', steps: ['customer-orders', 'devices'] },
  {
    id: 'branches-map',
    path: '/branches/map',
    steps: ['map', 'branch-list', 'copy-map', 'new-branch'],
  },
  {
    id: 'settings-users',
    path: '/settings/users',
    steps: ['team-list', 'new-member'],
    roles: ['ADMIN'],
  },
] as const satisfies readonly Plan[]

type Known = (typeof PLANS)[number]
type KeyOf<Plan> = Plan extends { id: infer Id extends string; steps: readonly (infer Target)[] }
  ? `tour.${Id}.${Target & string}`
  : never
/** Fails to compile when a step has no words. */
const keyOf = (plan: Known, step: string) => `tour.${plan.id}.${step}` as KeyOf<Known> & MessageKey

export function toursOf(role: Role, { t }: Text): ScreenTour[] {
  return PLANS.filter(
    (plan) => !('roles' in plan) || plan.roles.some((allowed) => allowed === role),
  ).map((plan) => ({
    id: plan.id,
    path: plan.path,
    steps: plan.steps.map((target) => {
      const key = keyOf(plan, target)
      return { target, title: t(key), text: t(`${key}.text` as MessageKey) }
    }),
  }))
}
