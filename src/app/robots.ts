import type { MetadataRoute } from 'next'
import { connection } from 'next/server'

import { getServerSideURL } from '@/utilities/getURL'

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection()
  const siteUrl = getServerSideURL()

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin/',
        '/api/',
        '/sommerfreizeit/account/',
        '/sommerfreizeit/logout',
        '/knallbonbon/bestatigen/',
      ],
    },
    sitemap: [`${siteUrl}/sitemap.xml`, `${siteUrl}/blog/sitemap.xml`],
  }
}
