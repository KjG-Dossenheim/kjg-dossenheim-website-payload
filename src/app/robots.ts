import type { MetadataRoute } from 'next'
import { connection } from 'next/server'

import { getServerSideURL } from '@/utilities/core/getURL'
import { PRIVATE_ROUTE_PREFIXES } from '@/utilities/core/privateRoutes'

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection()
  const siteUrl = getServerSideURL()

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/api/', ...PRIVATE_ROUTE_PREFIXES],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
