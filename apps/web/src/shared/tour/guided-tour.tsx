'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useText } from '../text/text-provider'
import { Icon } from '../ui/icon'
import { Tour, type TourStep, visibleSteps } from './tour'

export interface ScreenTour {
  id: string
  /** "/orders" for one page. "/orders/*" for everything under it. The first that fits is used. */
  path: string
  steps: TourStep[]
}

interface Props {
  tours: ScreenTour[]
  /** The tours this person has already finished or skipped, on any device. */
  seen: string[]
  onSeen: (id: string) => Promise<void>
}

/** Time for the screen to settle and for the person to look at it first. */
const START_MS = 900

const fits = (path: string, pathname: string) =>
  path.endsWith('*') ? pathname.startsWith(path.slice(0, -1)) : path === pathname

/** The button that opens the tour of the screen. On the first visit the tour opens by itself, once. */
export function GuidedTour({ tours, seen, onSeen }: Props) {
  const { t } = useText()
  const pathname = usePathname()
  const [done, setDone] = useState(seen)
  const [steps, setSteps] = useState<TourStep[] | null>(null)
  const tour = tours.find(({ path }) => fits(path, pathname))
  const isNew = tour !== undefined && !done.includes(tour.id)

  useEffect(() => {
    if (!tour || !isNew) return
    const timer = setTimeout(() => {
      // Never over something the person has already opened.
      if (!document.querySelector('dialog[open]')) setSteps(visibleSteps(tour.steps))
    }, START_MS)
    return () => clearTimeout(timer)
  }, [tour, isNew])

  if (!tour) return null

  function close() {
    setSteps(null)
    if (!tour || !isNew) return
    setDone([...done, tour.id])
    // Not worth interrupting anyone: if it fails, the tour only opens once more.
    onSeen(tour.id).catch(() => undefined)
  }

  return (
    <>
      <button
        type="button"
        aria-label={t('tour.open')}
        title={t('tour.open')}
        onClick={() => setSteps(visibleSteps(tour.steps))}
        className="grid size-11 place-items-center rounded-control text-muted transition-colors hover:bg-soft hover:text-ink active:bg-line"
      >
        <Icon name="help" />
      </button>
      {steps && steps.length > 0 ? <Tour key={tour.id} steps={steps} onClose={close} /> : null}
    </>
  )
}
