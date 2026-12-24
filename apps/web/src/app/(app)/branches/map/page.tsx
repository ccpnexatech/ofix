import type { Metadata } from 'next'
import { loadMapToken } from '@/features/branches/api'
import { BranchButton } from '@/features/branches/components/branch-dialog'
import { CopyMapLink } from '@/features/branches/components/copy-map-link'
import { loadBranches } from '@/shared/branches/read'
import { MapFrame } from '@/shared/map/map-frame'
import { directionsTo } from '@/shared/map/places'
import { readSession } from '@/shared/session/read'
import { readText } from '@/shared/text/server'
import { PageTitle } from '@/shared/ui/page-title'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await readText()
  return { title: t('nav.branches') }
}

export default async function BranchesPage() {
  const [{ user }, branches, { publicMapToken }, { t }] = await Promise.all([
    readSession(),
    loadBranches(),
    loadMapToken(),
    readText(),
  ])
  const places = branches.flatMap((branch) =>
    branch.latitude && branch.longitude
      ? [{ ...branch, latitude: Number(branch.latitude), longitude: Number(branch.longitude) }]
      : [],
  )
  const canWrite = user.role === 'ADMIN'

  return (
    <>
      <PageTitle title={t('branches.count', { n: branches.length })} hint={t('branches.hint')}>
        <div className="flex flex-wrap gap-2">
          <CopyMapLink token={publicMapToken} />
          {canWrite ? <BranchButton /> : null}
        </div>
      </PageTitle>
      <MapFrame places={places} />
      <ul data-tour="branch-list" className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {branches.map((branch) => {
          const place = places.find(({ id }) => id === branch.id)
          return (
            <li key={branch.id} className="rounded-card border border-line bg-surface p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-semibold text-lg">{branch.name}</h2>
                {canWrite ? <BranchButton branch={branch} /> : null}
              </div>
              <p className="mt-1 text-muted">
                {branch.address}, {branch.city} {branch.state}
              </p>
              {branch.phone ? <p className="mt-1 text-muted tabular-nums">{branch.phone}</p> : null}
              {place ? (
                <a
                  href={directionsTo(place)}
                  target="_blank"
                  rel="noopener"
                  className="mt-2 inline-flex min-h-11 items-center font-semibold text-action"
                >
                  {t('map.directions')}
                </a>
              ) : (
                <p className="mt-3 text-muted text-sm">{t('branch.noPlace')}</p>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
