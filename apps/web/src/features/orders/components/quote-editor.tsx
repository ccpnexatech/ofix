'use client'

import { calculateQuoteTotals, type ItemKind, type QuoteView } from '@ofix/shared'
import { useRef, useState } from 'react'
import { useSend } from '@/shared/actions/use-send'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { CONTROL } from '@/shared/ui/field'
import { Icon } from '@/shared/ui/icon'
import { ProblemNotice } from '@/shared/ui/notice'
import { useToast } from '@/shared/ui/toast'
import { saveQuote, sendQuote } from '../actions'
import { readMoney, writeMoney } from '../model/money'

interface Line {
  key: number
  kind: ItemKind
  description: string
  quantity: string
  price: string
}

/** The total follows what is typed. One button saves and sends; the draft can wait. */
export function QuoteEditor({ quote, ready }: { quote: QuoteView; ready: boolean }) {
  const { t, exact, locale } = useText()
  const notify = useToast()
  const { busy, problem, send } = useSend()
  const list = useRef<HTMLUListElement>(null)
  const nextKey = useRef(quote.items.length)
  const [tried, setTried] = useState(false)
  const [lines, setLines] = useState<Line[]>(() =>
    quote.items.map(({ kind, description, quantity, unitPriceCents }, key) => ({
      ...{ key, kind, description, quantity: String(quantity) },
      price: writeMoney(unitPriceCents, locale),
    })),
  )

  const items = lines.map(({ kind, description, quantity, price }) => ({
    kind,
    description: description.trim(),
    quantity: Number(quantity),
    unitPriceCents: readMoney(price) ?? Number.NaN,
  }))
  const problems = items.map(({ description, quantity, unitPriceCents }) => ({
    description: description.length < 2,
    quantity: !Number.isInteger(quantity) || quantity < 1,
    price: Number.isNaN(unitPriceCents),
  }))
  const complete = problems.every((line) => !Object.values(line).some(Boolean))
  const total = calculateQuoteTotals(
    items.map((item) => ({
      ...item,
      quantity: item.quantity || 0,
      unitPriceCents: item.unitPriceCents || 0,
    })),
  ).totalCents

  const change = (key: number, part: Partial<Line>) =>
    setLines(lines.map((line) => (line.key === key ? { ...line, ...part } : line)))

  function add(kind: ItemKind) {
    const key = nextKey.current++
    setLines([...lines, { key, kind, description: '', quantity: '1', price: '' }])
    requestAnimationFrame(() =>
      list.current?.querySelector<HTMLElement>('li:last-child input')?.focus(),
    )
  }

  function remove(key: number) {
    const before = lines
    setLines(lines.filter((line) => line.key !== key))
    notify(t('quote.removed'), () => setLines(before))
  }

  function submit(work: typeof saveQuote, message: string) {
    setTried(true)
    if (!complete || (work === sendQuote && total === 0)) {
      requestAnimationFrame(() =>
        list.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus(),
      )
      return
    }
    send(
      () => work(quote.id, { items }),
      () => notify(message),
    )
  }

  return (
    <div className="mt-6">
      <ul ref={list} className="space-y-4">
        {lines.map((line, index) => {
          const wrong = tried ? problems[index] : undefined
          return (
            <li
              key={line.key}
              className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-3 sm:grid-cols-[1fr_4.5rem_8.5rem_2.75rem]"
            >
              <Cell
                label={t(`kind.${line.kind}`)}
                wrong={wrong?.description}
                className="col-span-full sm:col-span-1"
              >
                <input
                  value={line.description}
                  placeholder={t(`kind.${line.kind}.example`)}
                  aria-invalid={wrong?.description || undefined}
                  onChange={(event) => change(line.key, { description: event.target.value })}
                  className={`min-h-12 placeholder:text-muted ${CONTROL}`}
                />
              </Cell>
              <div className="grid grid-cols-[4.5rem_1fr] gap-3 sm:contents">
                <Cell label={t('quote.quantity')} wrong={wrong?.quantity}>
                  <input
                    value={line.quantity}
                    inputMode="numeric"
                    aria-invalid={wrong?.quantity || undefined}
                    onChange={(event) => change(line.key, { quantity: event.target.value })}
                    className={`min-h-12 tabular-nums ${CONTROL}`}
                  />
                </Cell>
                <Cell label={t('quote.price')} wrong={wrong?.price}>
                  <input
                    value={line.price}
                    inputMode="decimal"
                    placeholder={writeMoney(0, locale)}
                    aria-invalid={wrong?.price || undefined}
                    onChange={(event) => change(line.key, { price: event.target.value })}
                    className={`min-h-12 text-right tabular-nums placeholder:text-muted ${CONTROL}`}
                  />
                </Cell>
              </div>
              <button
                type="button"
                aria-label={t('quote.remove', { name: line.description || t(`kind.${line.kind}`) })}
                onClick={() => remove(line.key)}
                className="grid size-11 place-items-center self-end rounded-control text-muted transition-colors hover:bg-danger-soft hover:text-danger"
              >
                <Icon name="trash" />
              </button>
            </li>
          )
        })}
      </ul>
      {tried && !(complete && total > 0) ? (
        <p className="mt-3 flex items-center gap-2 text-danger text-sm">
          <Icon name="alert" />
          {t(complete ? 'quote.empty' : 'quote.incomplete')}
        </p>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button look="quiet" icon="plus" onClick={() => add('PART')}>
          {t('quote.addPart')}
        </Button>
        <Button look="quiet" icon="plus" onClick={() => add('LABOR')}>
          {t('quote.addLabor')}
        </Button>
      </div>
      <p className="mt-6 flex max-w-none items-baseline justify-between border-line border-t pt-4 font-semibold">
        {t('quote.total')}
        <output className="font-display text-xl tabular-nums tracking-tight">
          {exact(total, 'money')}
        </output>
      </p>
      {problem ? (
        <div className="mt-4">
          <ProblemNotice>{problem.message}</ProblemNotice>
        </div>
      ) : null}
      {ready ? null : <p className="mt-4 text-muted">{t('quote.needsDiagnosis')}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <Button
          icon="send"
          busy={busy}
          disabled={!ready}
          onClick={() => submit(sendQuote, t('moved.SEND_QUOTE'))}
        >
          {t('quote.send')}
        </Button>
        <Button look="plain" busy={busy} onClick={() => submit(saveQuote, t('quote.saved'))}>
          {t('quote.save')}
        </Button>
      </div>
    </div>
  )
}

interface CellProps {
  label: string
  wrong: boolean | undefined
  className?: string
  children: React.ReactNode
}

function Cell({ label, wrong, className = '', children }: CellProps) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the control is the child
    <label className={`block ${className}`}>
      <span className={`text-sm ${wrong ? 'font-semibold text-danger' : 'text-muted'}`}>
        {label}
      </span>
      {children}
    </label>
  )
}
