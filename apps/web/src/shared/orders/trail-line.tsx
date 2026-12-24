import type { OrderStatus } from '@ofix/shared'
import type { Text } from '@/design/text'
import { Icon } from '../ui/icon'
import { Status } from '../ui/status'
import { POSITION, STAGES } from './trail'

export function StatusTag({ status, text }: { status: OrderStatus; text: Text }) {
  return <Status tone={POSITION[status].tone}>{text.t(`status.${status}`)}</Status>
}

/** Five short strokes: how far the device has gone, at a glance. The words are in the tag beside it. */
export function TrailMark({ status }: { status: OrderStatus }) {
  const { done } = POSITION[status]
  return (
    <span aria-hidden="true" className="flex w-full gap-1 @3xl:w-24">
      {STAGES.map((stage, index) => (
        <span
          key={stage}
          className={`h-1.5 flex-1 rounded-full ${
            index < done
              ? 'bg-action'
              : index === done && status !== 'CANCELED'
                ? 'bg-accent'
                : 'bg-line'
          }`}
        />
      ))}
    </span>
  )
}

const LOOKS = {
  passed: { bar: 'bg-on-hero', name: '' },
  here: { bar: 'bg-accent', name: 'font-semibold' },
  ahead: { bar: 'bg-hero-soft', name: 'opacity-80' },
} as const

/** The whole trail with its names, on the colored block of the order and of the customer's link. */
export function TrailLine({ status, text }: { status: OrderStatus; text: Text }) {
  const { done } = POSITION[status]
  const stateOf = (index: number) => {
    if (index < done) return 'passed'
    return index === done && status !== 'CANCELED' ? 'here' : 'ahead'
  }
  return (
    <ol className="grid grid-cols-5 gap-1.5 sm:gap-2" aria-label={text.t('trail.label')}>
      {STAGES.map((stage, index) => {
        const state = stateOf(index)
        const { bar, name } = LOOKS[state]
        return (
          <li key={stage} aria-current={state === 'here' ? 'step' : undefined} className="min-w-0">
            <span className={`block h-2 rounded-full ${bar}`} />
            {/* On a phone five names do not fit, so only the current one is written. */}
            <span
              className={`mt-2 flex items-center gap-1 text-sm ${name} ${state === 'here' ? '' : 'max-sm:sr-only'}`}
            >
              {state === 'passed' ? <Icon name="check" className="hidden size-4 sm:block" /> : null}
              <span className="whitespace-nowrap">{text.t(`trail.${stage}`)}</span>
              {state === 'passed' ? <span className="sr-only">{text.t('trail.done')}</span> : null}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
