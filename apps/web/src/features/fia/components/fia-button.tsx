'use client'

import { useState } from 'react'
import { useText } from '@/shared/text/text-provider'
import { Icon } from '@/shared/ui/icon'
import { useFia } from '../model/use-fia'
import { FiaDialog } from './fia-dialog'

/** The conversation lives here, so it is still there when the panel opens again. */
export function FiaButton() {
  const { t } = useText()
  const [open, setOpen] = useState(false)
  const fia = useFia()
  return (
    <>
      <button
        type="button"
        data-tour="fia"
        onClick={() => setOpen(true)}
        className="flex min-h-11 items-center gap-2 rounded-control px-3 font-semibold text-muted transition-colors hover:bg-soft hover:text-ink active:bg-line"
      >
        <Icon name="spark" />
        {t('fia.open')}
      </button>
      {open ? <FiaDialog fia={fia} onClose={() => setOpen(false)} /> : null}
    </>
  )
}
