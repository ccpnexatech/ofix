'use client'

import type { BranchSummary, CustomerView, EquipmentView, Priority } from '@ofix/shared'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useSend } from '@/shared/actions/use-send'
import { useText } from '@/shared/text/text-provider'
import { CARD } from '@/shared/ui/card'
import { useToast } from '@/shared/ui/toast'
import { openOrder } from '../actions'
import { endOfDay } from '../model/dates'
import { CustomerStep } from './wizard-customer'
import { EquipmentStep } from './wizard-equipment'
import { IssueStep } from './wizard-issue'
import { PromiseStep } from './wizard-promise'

interface Props {
  branches: BranchSummary[]
  /** The branch of the person, when it is fixed. */
  branchId: string | null
  /** Set when the order starts from the page of a customer. */
  customer: CustomerView | null
}

export const WIZARD_STEPS = ['customer', 'device', 'issue', 'promise'] as const

/** One question at a time. What was answered stays in sight and can be changed with one touch. */
export function Wizard({ branches, branchId, customer: known }: Props) {
  const { t } = useText()
  const router = useRouter()
  const notify = useToast()
  const { busy, problem, send } = useSend()
  const [step, setStep] = useState(known ? 1 : 0)
  const [customer, setCustomer] = useState(known)
  const [equipment, setEquipment] = useState<EquipmentView | null>(null)
  const [issue, setIssue] = useState('')

  const answers = [
    customer?.name,
    equipment ? `${equipment.type} ${equipment.brand} ${equipment.model}` : undefined,
    issue,
  ].slice(0, step)

  function finish(choice: { branchId: string; priority: Priority; day: string }) {
    if (!customer || !equipment) return
    send(
      () =>
        openOrder({
          branchId: choice.branchId,
          customerId: customer.id,
          equipmentId: equipment.id,
          reportedIssue: issue,
          priority: choice.priority,
          ...(choice.day ? { promisedAt: endOfDay(choice.day) } : {}),
        }),
      ({ id, code }) => {
        notify(t('wizard.done', { code }))
        router.push(`/orders/${id}`)
      },
    )
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div data-tour="wizard-steps">
        <p className="text-muted">
          {t('wizard.count', { step: step + 1, total: WIZARD_STEPS.length })}
        </p>
        <div aria-hidden="true" className="mt-2 grid grid-cols-4 gap-1.5">
          {WIZARD_STEPS.map((name, index) => (
            <span
              key={name}
              className={`h-1.5 rounded-full ${index <= step ? 'bg-action' : 'bg-line'}`}
            />
          ))}
        </div>
      </div>
      {answers.length > 0 ? (
        <ul
          className="mt-6 divide-y divide-line rounded-card bg-soft px-5 py-1"
          data-tour="wizard-answers"
        >
          {answers.map((answer, index) => (
            <li key={WIZARD_STEPS[index]} className="flex items-center justify-between gap-4 py-1">
              <span className="min-w-0 truncate">{answer}</span>
              <button
                type="button"
                onClick={() => setStep(index)}
                className="min-h-11 shrink-0 rounded-control px-2 font-semibold text-action"
              >
                {t('action.change')}
                <span className="sr-only"> {t(`wizard.${WIZARD_STEPS[index] ?? 'customer'}`)}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <section
        key={step}
        data-tour="wizard-question"
        className={`mt-6 transition-opacity duration-slow starting:opacity-0 ${CARD}`}
      >
        {step === 0 ? (
          <CustomerStep
            onChosen={(chosen) => {
              if (chosen.id !== customer?.id) setEquipment(null)
              setCustomer(chosen)
              setStep(1)
            }}
          />
        ) : null}
        {step === 1 && customer ? (
          <EquipmentStep
            customer={customer}
            onChosen={(chosen) => {
              setEquipment(chosen)
              setStep(issue ? 3 : 2)
            }}
          />
        ) : null}
        {step === 2 ? (
          <IssueStep
            value={issue}
            onWritten={(written) => {
              setIssue(written)
              setStep(3)
            }}
          />
        ) : null}
        {step === 3 ? (
          <PromiseStep
            branches={branches}
            branchId={branchId}
            busy={busy}
            problem={problem?.message ?? null}
            onChosen={finish}
          />
        ) : null}
      </section>
    </div>
  )
}
