import { readText } from '@/shared/text/server'

/** Holds the place of the content, so nothing jumps when it arrives. */
export default async function Loading() {
  const { t } = await readText()
  return (
    <div role="status">
      <span className="sr-only">{t('page.loading')}</span>
      <div aria-hidden="true" className="space-y-6">
        <div className="skeleton h-10 w-2/3 max-w-md rounded-control" />
        <div className="skeleton h-52 rounded-card" />
        <div className="skeleton h-72 rounded-card" />
      </div>
    </div>
  )
}
