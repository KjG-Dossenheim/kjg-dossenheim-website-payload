import type { MetadataRoute } from 'next'
import { connection } from 'next/server'
import { getPayload } from 'payload'

import config from '@payload-config'
import { getServerSideURL } from '@/utilities/getURL'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection()
  const siteUrl = getServerSideURL()

  const payload = await getPayload({ config })
  const blogPosts = await payload.find({
    collection: 'blogPosts',
    pagination: false,
    depth: 0,
    overrideAccess: false,
    where: {
      _status: { equals: 'published' },
    },
    select: {
      slug: true,
      updatedAt: true,
    },
  })

  return [
    {
      url: `${siteUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    ...blogPosts.docs.map((post) => ({
      url: `${siteUrl}/blog/${post.slug}`,
      lastModified: new Date(post.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ]
}
