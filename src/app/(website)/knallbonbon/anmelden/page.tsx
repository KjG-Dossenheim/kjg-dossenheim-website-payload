// React
import React from 'react'
import dynamic from 'next/dynamic'

// Payload
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import config from '@payload-config'
import { CACHE_TAGS } from '@/utilities/revalidate'

// UI Components
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

import type { Metadata } from 'next'
import type { EventOption } from './schema'

export const revalidate = 300 // Revalidate every 5 minutes

// Form Component - dynamically imported for better performance
const KnallbonbonAnmeldungForm = dynamic(
  () => import('./form').then((mod) => ({ default: mod.KnallbonbonAnmeldungForm })),
  {
    loading: () => (
      <Card>
        <CardHeader>
          <CardTitle>Knallbonbon Anmeldung</CardTitle>
          <CardDescription>
            Hier können Sie sich für unser Knallbonbon Event anmelden.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </CardContent>
      </Card>
    ),
  },
)

export function generateMetadata(): Metadata {
  return {
    title: 'Knallbonbon Anmeldung | ' + process.env.NEXT_PUBLIC_SITE_NAME,
    description: 'Melden Sie sich für das Knallbonbon Event an',
  }
}

const getUpcomingEventsCached = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({
      collection: 'knallbonbonEvents',
      where: {
        date: { greater_than: new Date().toISOString() },
      },
      sort: 'date',
      depth: 0, // Prevents the 'participants' join field from resolving all registration docs
    })
    return docs
  },
  ['knallbonbon-events-anmelden'],
  { tags: [CACHE_TAGS.knallbonbonEvents], revalidate: 300 },
)

/**
 * Server Component — fetches event data at request time (ISR'd for 300s)
 * so the form renders with pre-populated event options, eliminating the
 * client-side REST API waterfall.
 */
export default async function KnallbonbonAnmeldungPage() {
  const eventDateFormatter = new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  let initialEvents: EventOption[] = []

  try {
    const docs = await getUpcomingEventsCached()

    initialEvents = docs.map((event) => {
      const eventDate = event.date ? new Date(event.date) : null
      const dateLabel = eventDate ? eventDateFormatter.format(eventDate) : 'Datum unbekannt'

      return {
        id: event.id,
        title: String(event.title || 'Unbekannte Veranstaltung'),
        dateLabel,
        date: event.date ?? undefined,
        isFull: event.isFull || false,
        freeSpots: event.maxParticipants
          ? Math.max(event.maxParticipants - (event.participantCount || 0), 0)
          : 0,
        maxParticipants: event.maxParticipants ?? undefined,
        minAge: event.minAge ?? undefined,
        maxAge: event.maxAge ?? undefined,
      } satisfies EventOption
    })
  } catch (error) {
    console.error('Failed to fetch Knallbonbon events (server-side):', error)
    // initialEvents stays [] — the client hook will fall back to its own fetch
  }

  return (
    <section className="container mx-auto max-w-3xl px-4 py-12 lg:py-16">
      <KnallbonbonAnmeldungForm initialEvents={initialEvents} />
    </section>
  )
}
