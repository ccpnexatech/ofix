'use client'

import { useText } from '@/shared/text/text-provider'
import { Button } from '@/shared/ui/button'
import { useToast } from '@/shared/ui/toast'

export function CopyMapLink({ token }: { token: string }) {
  const { t } = useText()
  const notify = useToast()
  async function copy() {
    await navigator.clipboard.writeText(`${window.location.origin}/m/${token}`)
    notify(t('map.copied'))
  }
  return (
    <Button look="quiet" icon="copy" data-tour="copy-map" onClick={copy}>
      {t('map.copy')}
    </Button>
  )
}
