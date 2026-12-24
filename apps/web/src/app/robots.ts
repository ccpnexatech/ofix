import type { MetadataRoute } from 'next'

/** Everything is behind a login or a private link. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/login', disallow: '/' } }
}
