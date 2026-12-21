import type { MetadataRoute } from 'next'
import { connection } from 'next/server'
import { getPayload } from 'payload'

import config from '@payload-config'
import { getServerSideURL } from '@/utilities/getURL'
import { getStaticRoutePaths } from '@/utilities/sitemapRoutes'
import { getMartinsumzugSongs } from '@/utilities/songs'

type RouteMeta = {
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>
  priority: number
}

const DEFAULT_ROUTE_META: RouteMeta = {
  changeFrequency: 'monthly',
  priority: 0.6,
}

const ROUTE_META_OVERRIDES: Record<string, Partial<RouteMeta>> = {
  '/': { changeFrequency: 'weekly', priority: 1.0 },
  '/blog': { changeFrequency: 'weekly', priority: 0.9 },
  '/sommerfreizeit': { changeFrequency: 'weekly', priority: 0.8 },
  '/knallbonbon': { changeFrequency: 'weekly', priority: 0.8 },
  '/tannenbaumaktion': { changeFrequency: 'weekly', priority: 0.8 },
  '/impressum': { changeFrequency: 'yearly', priority: 0.3 },
  '/agb': { changeFrequency: 'yearly', priority: 0.3 },
  '/datenschutz': { changeFrequency: 'yearly', priority: 0.3 },
  '/datenschutz/allgemein': { changeFrequency: 'yearly', priority: 0.3 },
  '/datenschutz/sommerfreizeit': { changeFrequency: 'yearly', priority: 0.3 },
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection()
  const siteUrl = getServerSideURL()
  const now = new Date()

  const staticEntries: MetadataRoute.Sitemap = (await getStaticRoutePaths()).map((routePath) => ({
    url: routePath === '/' ? siteUrl : `${siteUrl}${routePath}`,
    lastModified: now,
    ...DEFAULT_ROUTE_META,
    ...(ROUTE_META_OVERRIDES[routePath] ?? {}),
  }))

  try {
    const payload = await getPayload({ config })
    const [songs, teamMembers, blogPosts] = await Promise.all([
      getMartinsumzugSongs(),
      payload.find({
        collection: 'team',
        pagination: false,
        depth: 0,
        select: {
          updatedAt: true,
        },
      }),
      payload.find({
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
      }),
    ])

    const songEntries: MetadataRoute.Sitemap = songs
      .filter((song) => Boolean(song.slug))
      .map((song) => ({
        url: `${siteUrl}/martinsumzug/lieder/${song.slug}`,
        lastModified: now,
        changeFrequency: 'yearly',
        priority: 0.6,
      }))

    const teamEntries: MetadataRoute.Sitemap = teamMembers.docs.map((member) => ({
      url: `${siteUrl}/team/${member.id}`,
      lastModified: member.updatedAt ? new Date(member.updatedAt) : now,
      changeFrequency: 'monthly',
      priority: 0.6,
    }))

    const blogEntries: MetadataRoute.Sitemap = blogPosts.docs
      .filter((post) => Boolean(post.slug))
      .map((post) => ({
        url: `${siteUrl}/blog/${post.slug}`,
        lastModified: post.updatedAt ? new Date(post.updatedAt) : now,
        changeFrequency: 'monthly',
        priority: 0.8,
      }))

    return [...staticEntries, ...songEntries, ...teamEntries, ...blogEntries]
  } catch (error) {
    console.error('[sitemap] Failed to fetch dynamic entries:', error)
    return staticEntries
  }
}
