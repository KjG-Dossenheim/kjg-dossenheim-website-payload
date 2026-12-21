import type { MetadataRoute } from 'next'
import { connection } from 'next/server'
import { getPayload } from 'payload'

import config from '@payload-config'
import { getServerSideURL } from '@/utilities/getURL'
import { getMartinsumzugSongs } from '@/utilities/songs'

const STATIC_ROUTES: Array<{
  path: string
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
  priority: number
}> = [
  { path: '', changeFrequency: 'weekly', priority: 1.0 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/aktionen', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/team', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/kontakt', changeFrequency: 'yearly', priority: 0.7 },
  { path: '/mitglied', changeFrequency: 'yearly', priority: 0.7 },
  { path: '/feedback', changeFrequency: 'yearly', priority: 0.6 },
  { path: '/sommerfreizeit', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/sommerfreizeit/anmelden', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/sommerfreizeit/buchen', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/sommerfreizeit/informationen', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/sommerfreizeit/packliste', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/sommerfreizeit/feedback', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/knallbonbon', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/knallbonbon/anmelden', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/knallbonbon/abmelden', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/tannenbaumaktion', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/tannenbaumaktion/melden', changeFrequency: 'weekly', priority: 0.7 },
  { path: '/martinsumzug', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/martinsumzug/lieder', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/adventsmarkt', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/72stunden', changeFrequency: 'yearly', priority: 0.7 },
  { path: '/impressum', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/agb', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/datenschutz', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/datenschutz/allgemein', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/datenschutz/sommerfreizeit', changeFrequency: 'yearly', priority: 0.3 },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection()
  const siteUrl = getServerSideURL()
  const now = new Date()

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map(
    ({ path, changeFrequency, priority }) => ({
      url: `${siteUrl}${path}`,
      lastModified: now,
      changeFrequency,
      priority,
    }),
  )

  try {
    const payload = await getPayload({ config })
    const [songs, teamMembers] = await Promise.all([
      getMartinsumzugSongs(),
      payload.find({
        collection: 'team',
        pagination: false,
        depth: 0,
        select: {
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

    return [...staticEntries, ...songEntries, ...teamEntries]
  } catch (error) {
    console.error('[sitemap] Failed to fetch dynamic entries:', error)
    return staticEntries
  }
}
