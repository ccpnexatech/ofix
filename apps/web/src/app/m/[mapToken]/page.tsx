import { APP_NAME, publicMapResponseSchema } from '@ofix/shared'
import type { Metadata } from 'next'
import { request } from '@/shared/http/request'
import { MapFrame } from '@/shared/map/map-frame'
import { directionsTo } from '@/shared/map/places'
import { readText } from '@/shared/text/server'
import { Icon } from '@/shared/ui/icon'
import { PublicFrame } from '@/shared/ui/public-frame'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await readText()
  return { title: t('publicMap.title') }
}

export default async function PublicMapPage({ params }: PageProps<'/m/[mapToken]'>) {
  const { mapToken } = await params
  const [result, { t }] = await Promise.all([
    request(`/public/map/${encodeURIComponent(mapToken)}`, publicMapResponseSchema),
    readText(),
  ])
  if (!result.ok) {
    return (
      <PublicFrame name={APP_NAME}>
        <h1 className="mt-10 font-semibold text-2xl">{t('publicMap.missing')}</h1>
        <p className="mt-3 text-muted">{result.message}</p>
      </PublicFrame>
    )
  }
  const { tenantName, branches } = result.data
  const places = branches.map(({ lat, lng, ...branch }) => ({
    ...branch,
    id: branch.name,
    latitude: lat,
    longitude: lng,
  }))

  return (
    <PublicFrame name={tenantName} wide>
      <h1 className="font-semibold text-2xl">{t('publicMap.count', { n: places.length })}</h1>
      <p className="mt-2 mb-6 text-muted">{t('publicMap.hint')}</p>
      <MapFrame places={places} className="h-[45dvh] min-h-72" />
      <ul className="grid gap-4 py-6 sm:grid-cols-2">
        {places.map((place) => (
          <li key={place.id} className="rounded-card border border-line bg-surface p-6">
            <h2 className="font-semibold text-lg">{place.name}</h2>
            <p className="mt-1 text-muted">
              {place.address}, {place.city} {place.state}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-6">
              <a
                href={directionsTo(place)}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 items-center gap-2 font-semibold text-action"
              >
                <Icon name="pin" />
                {t('map.directions')}
              </a>
              {place.phone ? (
                <a
                  href={`tel:${place.phone.replaceAll(/[^\d+]/g, '')}`}
                  className="inline-flex min-h-11 items-center gap-2 font-semibold text-action"
                >
                  <Icon name="phone" />
                  <span className="tabular-nums">{place.phone}</span>
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </PublicFrame>
  )
}
