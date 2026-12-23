// React and Next.js
import React from 'react'
import type { Metadata } from 'next'

import { unstable_cache } from 'next/cache'

// Payload CMS
import { getPayload } from 'payload'
import config from '@payload-config'
import { CACHE_TAGS } from '@/utilities/core/revalidate'

// Homepage components
import HeroSection from './_components/home/HeroSection'
import UpcomingActionsSection, { type HomeAction } from './_components/home/UpcomingActionsSection'
import CtaSection from './_components/home/CtaSection'

const FALLBACK_HEADLINE = 'Willkommen bei der KjG'
const FALLBACK_SUBLINE =
  'Die KjG Dossenheim vertritt die Interessen der Kinder und Jugendlichen in der katholischen Gemeinde Dossenheim'
const UPCOMING_ACTIONS_LIMIT = 3

const getStartseite = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    return payload.findGlobal({ slug: 'startseite' })
  },
  ['startseite'],
  { tags: [CACHE_TAGS.startseite] },
)

const getUpcomingActionsCached = unstable_cache(
  async (): Promise<HomeAction[]> => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'jahresplan',
      overrideAccess: false,
      where: {
        startDate: {
          greater_than_equal: new Date().toISOString(),
        },
      },
      sort: 'startDate',
      limit: UPCOMING_ACTIONS_LIMIT,
      select: {
        id: true,
        title: true,
        startDate: true,
        endDate: true,
        description: true,
        location: true,
        url: true,
      },
    })

    return docs.map((event) => ({
      id: event.id,
      title: event.title,
      startDate: event.startDate,
      endDate: event.endDate,
      description: event.description,
      location: event.location,
      url: event.url,
    }))
  },
  ['jahresplan-upcoming'],
  { tags: [CACHE_TAGS.jahresplan], revalidate: 300 },
)

async function getUpcomingActions(): Promise<HomeAction[]> {
  try {
    return await getUpcomingActionsCached()
  } catch (error) {
    console.error('Failed to load upcoming actions:', error)
    return []
  }
}

export const revalidate = 300 // Revalidate every 5 minutes

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStartseite()
  return {
    title: `${page.meta?.title || 'Startseite'} | ${process.env.NEXT_PUBLIC_SITE_NAME}`,
    description: page.meta?.description || '',
  }
}

export default async function Page() {
  const [page, events] = await Promise.all([getStartseite(), getUpcomingActions()])

  return (
    <>
      <HeroSection
        headline={page.hero?.headline || FALLBACK_HEADLINE}
        subline={page.hero?.subline || FALLBACK_SUBLINE}
        neuigkeiten={page.neuigkeiten}
      />
      <UpcomingActionsSection events={events} />
      <CtaSection />
    </>
  )
}
