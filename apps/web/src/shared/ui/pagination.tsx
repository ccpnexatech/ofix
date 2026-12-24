import type { Text } from '@/design/text'
import { LinkButton } from './button'

interface Props {
  meta: { page: number; totalPages: number; total: number }
  hrefOf: (page: number) => string
  text: Text
}

export function Pagination({ meta: { page, totalPages }, hrefOf, text: { t } }: Props) {
  if (totalPages <= 1) return null
  return (
    <nav aria-label={t('list.pages')} className="mt-6 flex items-center justify-between gap-4">
      {page > 1 ? (
        <LinkButton look="quiet" icon="back" href={hrefOf(page - 1)}>
          {t('list.previous')}
        </LinkButton>
      ) : (
        <span />
      )}
      <span className="text-muted tabular-nums">{t('list.page', { page, total: totalPages })}</span>
      {page < totalPages ? (
        <LinkButton look="quiet" href={hrefOf(page + 1)}>
          {t('list.next')}
        </LinkButton>
      ) : (
        <span />
      )}
    </nav>
  )
}
