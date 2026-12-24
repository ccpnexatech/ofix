'use client'

import L from 'leaflet'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { useText } from '../text/text-provider'
import { directionsTo, type Place } from './places'

/** Drawn here, so there is no image to load and it follows the colors of the theme. */
const pin = L.divIcon({
  className: '',
  html: '<svg viewBox="0 0 32 40" width="32" height="40" class="map-pin"><path d="M16 0C7.2 0 0 7.1 0 15.8 0 27.7 16 40 16 40s16-12.3 16-24.2C32 7.1 24.8 0 16 0Z"/><circle cx="16" cy="15.5" r="6"/></svg>',
  iconSize: [32, 40],
  iconAnchor: [16, 40],
  popupAnchor: [0, -36],
})

export default function PlacesMap({ places }: { places: Place[] }) {
  const { t } = useText()
  const bounds = L.latLngBounds(places.map(({ latitude, longitude }) => [latitude, longitude]))
  return (
    <MapContainer
      bounds={bounds.pad(0.35)}
      maxZoom={17}
      scrollWheelZoom={false}
      className="z-0 size-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        // OpenStreetMap refuses who does not say the site. Only the site: the address of the page is a secret link.
        referrerPolicy="strict-origin"
      />
      {places.map((place) => (
        <Marker
          key={place.id}
          position={[place.latitude, place.longitude]}
          icon={pin}
          alt={place.name}
        >
          <Popup>
            <strong className="block text-base">{place.name}</strong>
            {place.address}
            <a
              href={directionsTo(place)}
              target="_blank"
              rel="noopener"
              className="mt-2 block font-semibold underline"
            >
              {t('map.directions')}
            </a>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}
