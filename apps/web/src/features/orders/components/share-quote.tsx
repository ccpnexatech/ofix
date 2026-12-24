'use client'

import type { OrderDetailView } from '@ofix/shared'
import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { Icon } from '@/shared/ui/icon'
import { useToast } from '@/shared/ui/toast'
import { whatsappLink } from '../model/whatsapp'

/** The link goes by the shop's own WhatsApp, with the message ready. The person still presses send. */
export function ShareQuote({ order, company }: { order: OrderDetailView; company: string }) {
  const { t } = useText()
  const notify = useToast()
  const token = order.quotes[0]?.publicToken
  if (!token) return null

  const linkOf = () => `${window.location.origin}/q/${token}`

  async function copy() {
    await navigator.clipboard.writeText(linkOf())
    notify(t('share.copied'))
  }

  function open() {
    const message = t('share.message', {
      name: order.customer.name.split(' ')[0] ?? '',
      company,
      device: `${order.equipment.brand} ${order.equipment.model}`,
      link: linkOf(),
    })
    window.open(whatsappLink(order.customer.phone, message), '_blank', 'noopener')
  }

  return (
    <div className="flex flex-wrap gap-2" data-tour="share-quote">
      <Button look="accent" icon="send" onClick={open}>
        {t('share.whatsapp')}
      </Button>
      <button
        type="button"
        onClick={copy}
        className="inline-flex min-h-12 items-center gap-2 rounded-control bg-hero-soft px-5 font-semibold text-on-hero transition-[scale,opacity] hover:opacity-90 active:scale-97"
      >
        <Icon name="copy" />
        {t('share.copy')}
      </button>
    </div>
  )
}
