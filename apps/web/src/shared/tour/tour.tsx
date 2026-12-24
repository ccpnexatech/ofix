'use client'

import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { useText } from '../text/text-provider'
import { Button } from '../ui/button'

export interface TourStep {
  /** The value of data-tour in the element this step explains. */
  target: string
  title: string
  text: string
}

interface Box {
  top: number
  left: number
  width: number
  height: number
}

const GAP = 8
const CARD_HEIGHT = 230

const elementOf = (target: string) =>
  [...document.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`)].find(
    (element) => element.getClientRects().length > 0,
  )

/** What this person does not see on the screen is left out, so no step points at nothing. */
export const visibleSteps = (steps: TourStep[]) => steps.filter(({ target }) => elementOf(target))

function measure(target: string): Box | null {
  const box = elementOf(target)?.getBoundingClientRect()
  if (!box) return null
  return {
    top: box.top - GAP,
    left: Math.max(4, box.left - GAP),
    width: Math.min(box.width + 2 * GAP, window.innerWidth - 8),
    height: box.height + 2 * GAP,
  }
}

const isPhone = () => window.innerWidth < 640

/** Below the element, or above it when there is no room. On a phone, at the edge that hides less. */
function cardPlace({ top, left, height }: Box): { top?: number; bottom?: number; left?: number } {
  const below = top + height + GAP
  const fits = below + CARD_HEIGHT < window.innerHeight
  if (isPhone()) {
    const hiddenAtBottom = top + height - (window.innerHeight - CARD_HEIGHT - 16)
    const hiddenAtTop = CARD_HEIGHT + 16 - top
    return hiddenAtBottom <= Math.max(0, hiddenAtTop) ? { bottom: 16 } : { top: 16 }
  }
  const x = Math.min(left, window.innerWidth - 400)
  if (fits) return { top: below, left: x }
  return top > CARD_HEIGHT
    ? { bottom: window.innerHeight - top + GAP, left: x }
    : { bottom: 24, left: x }
}

/**
 * Explains the screen over the real screen: one element in the light, one idea in each step.
 * A native dialog holds the focus, closes with Esc and gives the focus back.
 */
export function Tour({ steps, onClose }: { steps: TourStep[]; onClose: () => void }) {
  const { t } = useText()
  const id = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)
  const [box, setBox] = useState<Box | null>(null)
  const step = steps[index]
  const target = step?.target
  const last = index === steps.length - 1

  const follow = useCallback(() => setBox(target ? measure(target) : null), [target])

  useEffect(() => dialog.current?.showModal(), [])

  useLayoutEffect(() => {
    if (target) elementOf(target)?.scrollIntoView({ block: 'center', behavior: 'instant' })
    // What is taller than the free space shows its beginning, where the title is.
    const box = target ? measure(target) : null
    if (box && isPhone() && box.height > window.innerHeight - 2 * CARD_HEIGHT) {
      window.scrollBy({ top: box.top - 2 * GAP, behavior: 'instant' })
    }
    follow()
    window.addEventListener('resize', follow)
    window.addEventListener('scroll', follow, true)
    return () => {
      window.removeEventListener('resize', follow)
      window.removeEventListener('scroll', follow, true)
    }
  }, [target, follow])

  const next = () => (last ? dialog.current?.close() : setIndex(index + 1))
  const back = () => setIndex(Math.max(0, index - 1))

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowRight') next()
    if (event.key === 'ArrowLeft') back()
  }

  if (!step) return null

  return (
    <dialog
      ref={dialog}
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      onClose={onClose}
      onKeyDown={handleKeyDown}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent text-ink backdrop:bg-transparent"
    >
      {box ? (
        <>
          {/* Its shadow darkens everything else. A key for each step, so it fades instead of sliding. */}
          <span
            key={`light-${index}`}
            aria-hidden="true"
            style={box}
            className="absolute rounded-control shadow-[0_0_0_200vmax_rgb(var(--shade)/0.62)] ring-3 ring-accent transition-opacity duration-slow starting:opacity-0"
          />
          <div
            key={`card-${index}`}
            aria-live="polite"
            style={cardPlace(box)}
            className="absolute max-sm:inset-x-4 rounded-card bg-surface p-6 transition-[translate,opacity] duration-base starting:translate-y-2 starting:opacity-0 sm:w-96"
          >
            <p className="text-muted text-sm">
              {t('tour.count', { step: index + 1, total: steps.length })}
            </p>
            <h2 id={`${id}-title`} className="mt-1 font-semibold text-lg">
              {step.title}
            </h2>
            <p id={`${id}-text`} className="mt-2">
              {step.text}
            </p>
            <div className="mt-5 flex items-center gap-2">
              {last ? null : (
                <Button look="plain" onClick={() => dialog.current?.close()} className="-ml-5">
                  {t('tour.skip')}
                </Button>
              )}
              <span className="ml-auto flex gap-2">
                {index > 0 ? (
                  <Button look="quiet" onClick={back}>
                    {t('action.back')}
                  </Button>
                ) : null}
                {/* biome-ignore lint/a11y/noAutofocus: the dialog has just opened, and this is its next step */}
                <Button autoFocus onClick={next}>
                  {t(last ? 'tour.done' : 'action.next')}
                </Button>
              </span>
            </div>
          </div>
        </>
      ) : null}
    </dialog>
  )
}
