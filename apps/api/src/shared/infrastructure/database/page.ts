import { type Paginated, type PaginationQuery, pageMeta } from '@ofix/shared'

export async function paginate<Row>(
  query: PaginationQuery,
  find: (page: { skip: number; take: number }) => Promise<Row[]>,
  count: () => Promise<number>,
): Promise<Paginated<Row>> {
  const page = { skip: (query.page - 1) * query.perPage, take: query.perPage }
  const [data, total] = await Promise.all([find(page), count()])
  return { data, meta: pageMeta(query, total) }
}

/** Searches ignoring upper and lower case. */
export const contains = (text: string) => ({ contains: text, mode: 'insensitive' as const })
