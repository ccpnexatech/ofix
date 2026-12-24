'use client'

import { type ReactNode, useEffect, useId, useRef } from 'react'
import { useText } from '../text/text-provider'
import { Icon } from './icon'

interface Props {
  title: string
  hint?: string
  /** "side" for a long form or a conversation. "center" for one question. */
  place?: 'center' | 'side'
  onClose: () => void
  children: ReactNode
}

const PLACES = {
  center:
    'm-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg rounded-card starting:open:scale-97',
  side: 'inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md starting:open:translate-x-8',
}

/** Native dialog: it holds the focus, closes with Esc and gives the focus back. */
export function Dialog({ title, hint, place = 'center', onClose, children }: Props) {
  const { t } = useText()
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()

  useEffect(() => dialog.current?.showModal(), [])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={id}
      onClose={onClose}
      // The panel fills the dialog, so a press on the dialog itself is a press outside.
      onPointerDown={(event) => event.target === event.currentTarget && dialog.current?.close()}
      className={`fixed overflow-y-auto bg-surface text-ink transition-[translate,scale,opacity] duration-base backdrop:bg-[rgb(var(--shade)/0.5)] starting:open:opacity-0 ${PLACES[place]}`}
    >
      <div className="flex min-h-full flex-col p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <h2 id={id} className="font-semibold text-xl">
            {title}
          </h2>
          <button
            type="button"
            aria-label={t('action.close')}
            onClick={() => dialog.current?.close()}
            className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-control text-muted transition-colors hover:bg-soft hover:text-ink"
          >
            <Icon name="close" />
          </button>
        </div>
        {hint ? <p className="mt-1 text-muted">{hint}</p> : null}
        <div className="mt-6 flex flex-1 flex-col">{children}</div>
      </div>
    </dialog>
  )
}
