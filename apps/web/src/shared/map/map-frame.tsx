'use client'

import dynamic from 'next/dynamic'
import type { Place } from './places'

/** The map is heavy and only draws in the browser. Its place is held, so nothing jumps. */
const PlacesMap = dynamic(() => import('./map'), {
  ssr: false,
  loading: () => <div aria-hidden="true" className="skeleton size-full" />,
})

export function MapFrame({ places, className = 'h-96' }: { places: Place[]; className?: string }) {
  if (places.length === 0) return null
  return (
    <div
      data-tour="map"
      className={`overflow-hidden rounded-card border border-line bg-soft ${className}`}
    >
      <PlacesMap places={places} />
    </div>
  )
}
