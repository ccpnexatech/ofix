'use client'

import type { ItemKind } from '@ofix/shared'
import { useText } from '../text/text-provider'

interface Item {
  kind: ItemKind
  description: string
  quantity: number
  subtotalCents: number
}

/** The same reading for the shop and for the customer: what it is, how much, and the total last. */
export function QuoteItems({ items, total }: { items: Item[]; total: number }) {
  const { t, exact } = useText()
  return (
    <div>
      <ul className="divide-y divide-line">
        {items.map(({ kind, description, quantity, subtotalCents }) => (
          <li
            key={`${kind} ${description} ${subtotalCents}`}
            className="flex items-baseline justify-between gap-6 py-3 first:pt-0"
          >
            <span>
              {description}
              <span className="block text-muted text-sm">
                {t(`kind.${kind}`)}
                {quantity > 1 ? `, ${t('quote.times', { quantity })}` : ''}
              </span>
            </span>
            <span className="whitespace-nowrap tabular-nums">
              {subtotalCents === 0 ? t('quote.free') : exact(subtotalCents, 'money')}
            </span>
          </li>
        ))}
      </ul>
      <p className="flex max-w-none items-baseline justify-between gap-6 border-line border-t pt-4 font-semibold">
        {t('quote.total')}
        <span className="font-display text-xl tabular-nums tracking-tight">
          {exact(total, 'money')}
        </span>
      </p>
    </div>
  )
}
