'use client'

import { createContext, type ReactNode, useCallback, useContext, useEffect, useState } from 'react'
import { useText } from '../text/text-provider'
import { Button } from './button'
import { Icon } from './icon'

interface Notice {
  id: number
  message: string
  undo?: (() => void) | undefined
}

type Notify = (message: string, undo?: () => void) => void
const ToastContext = createContext<Notify | null>(null)
const DURATION_MS = 7_000

/** Says that something worked. A problem is never here: it stays beside what caused it. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null)
  const notify = useCallback<Notify>((message, undo) => {
    setNotice({ id: Date.now(), message, undo })
  }, [])
  const close = useCallback(() => setNotice(null), [])

  return (
    <ToastContext value={notify}>
      {children}
      {/* Always in the page, so screen readers hear each change. */}
      <div
        role="status"
        className="fixed inset-x-4 bottom-24 z-40 lg:bottom-6 mx-auto w-fit max-w-lg"
      >
        {notice ? <Toast key={notice.id} notice={notice} onClose={close} /> : null}
      </div>
    </ToastContext>
  )
}

export function useToast(): Notify {
  const notify = useContext(ToastContext)
  if (!notify) throw new Error('useToast needs a ToastProvider above it.')
  return notify
}

/** Closes by itself, but waits while the pointer or the focus is on it. */
function Toast({ notice: { message, undo }, onClose }: { notice: Notice; onClose: () => void }) {
  const { t } = useText()
  const [held, setHeld] = useState(false)

  useEffect(() => {
    if (held) return
    const timer = setTimeout(onClose, DURATION_MS)
    return () => clearTimeout(timer)
  }, [held, onClose])

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: pausing the timer is not an action
    <div
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className="flex min-h-14 items-center gap-3 rounded-card bg-ink py-1.5 pr-2 pl-5 text-page [--focus:var(--page)] transition-[translate,opacity] duration-base starting:translate-y-4 starting:opacity-0"
    >
      <Icon name="check" drawn />
      <span className="pr-3">{message}</span>
      {undo ? (
        <Button
          look="accent"
          icon="undo"
          onClick={() => {
            undo()
            onClose()
          }}
        >
          {t('action.undo')}
        </Button>
      ) : null}
    </div>
  )
}
