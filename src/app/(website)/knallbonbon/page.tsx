// React and Next.js
import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'

// Payload CMS
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import config from '@payload-config'
import { CACHE_TAGS } from '@/utilities/revalidate'
import type { Knallbonbon, KnallbonbonEvent } from '@/payload-types'

// UI Components
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button'
import { ButtonGroup, ButtonGroupText } from '@/components/ui/button-group'

// Custom Components
import { formatDateLocale } from '@/components/common/formatDateLocale'
import LogoEvangelisch from '@/graphics/logo/LogoEvangelisch'
import { getServerSideURL } from '@/utilities/getURL'
import { User, Mail } from 'lucide-react'

// Client Components
import { QRDialog } from './QRDialog'

export const revalidate = 300 // Revalidate every 5 minutes

export function generateMetadata(): Metadata {
  return {
    title: `Knallbonbon | ${process.env.NEXT_PUBLIC_SITE_NAME}`,
    description: 'Der Knallbonbon der Evangelischen Kirchengemeinde Dossenheim',
  }
}

// Extracted event card component for better readability and performance
function EventCard({ event }: { event: KnallbonbonEvent }) {
  const spotsLeft =
    event.maxParticipants && event.participantCount != null
      ? event.maxParticipants - event.participantCount
      : null
  const isFull = event.isFull || (spotsLeft !== null && spotsLeft <= 0)

  return (
    <Card key={event.id} className="mb-4">
      <CardHeader>
        <CardTitle>{event.title}</CardTitle>
        <CardDescription>
          {formatDateLocale(event.date, "EEEE, d. MMMM yyyy 'um' H:mm")}
        </CardDescription>
        <CardDescription>Ort: {event.location}</CardDescription>
      </CardHeader>
      {event.additionalInfo && (
        <CardHeader>
          <h3 className="font-medium">Zusätzliche Informationen:</h3>
          <p className="text-muted-foreground text-sm">{event.additionalInfo}</p>
        </CardHeader>
      )}
      <CardFooter>
        <ButtonGroup>
          <Link
            href={`/knallbonbon/anmelden?event=${event.id}`}
            data-slot="button"
            className={`${buttonVariants({})} flex flex-row items-center gap-2`}
          >
            <User />
            {isFull ? 'Warteliste' : 'Anmelden'}
          </Link>
          {!isFull && spotsLeft !== null && (
            <ButtonGroupText>
              {spotsLeft} {spotsLeft === 1 ? 'Platz' : 'Plätze'}
            </ButtonGroupText>
          )}
        </ButtonGroup>
        <QRDialog eventId={event.id} siteUrl={getServerSideURL()} />
      </CardFooter>
    </Card>
  )
}

// Empty state component
function NoEventsCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Keine Veranstaltungen</CardTitle>
        <CardDescription>
          Aktuell sind keine Knallbonbon-Veranstaltungen geplant. Schaue bald wieder vorbei!
        </CardDescription>
      </CardHeader>
    </Card>
  )
}

const getKnallbonbonCached = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    return payload.findGlobal({
      slug: 'knallbonbon',
    }) as Promise<Knallbonbon>
  },
  ['knallbonbon'],
  { tags: [CACHE_TAGS.knallbonbon] },
)

const getUpcomingEventsCached = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    return payload.find({
      collection: 'knallbonbonEvents',
      where: {
        date: {
          greater_than_equal: new Date().toISOString(),
        },
      },
      sort: 'date',
      limit: 100,
    })
  },
  ['knallbonbon-events-upcoming'],
  { tags: [CACHE_TAGS.knallbonbonEvents], revalidate: 300 },
)

export default async function Page() {
  // Fetch data in parallel for better performance
  const [knallbonbon, knallbonbonEvents] = await Promise.all([
    getKnallbonbonCached(),
    getUpcomingEventsCached(),
  ])

  return (
    <section>
      {/* Hero Section */}
      <section className="container mx-auto p-6">
        <div className="flex flex-col items-center text-center">
          <LogoEvangelisch className="h-auto w-40 pb-8 md:w-52" />
          <h1 className="mb-4 text-4xl leading-none font-extrabold tracking-tight md:text-5xl lg:text-6xl">
            {knallbonbon.title}
          </h1>
          <p className="text-muted-foreground mb-8 max-w-2xl text-lg font-normal sm:px-16 lg:text-xl">
            {knallbonbon.description}
          </p>
        </div>
        <div className="flex justify-center">
          <Link href="/knallbonbon/anmelden" className={buttonVariants({})}>
            <User />
            Jetzt anmelden
          </Link>
          <Link
            href="mailto:info@evangelischejugend.org"
            className={`${buttonVariants({ variant: 'outline' })} ml-4`}
          >
            <Mail />
            Kontaktieren
          </Link>
        </div>
      </section>

      {/* Events Section */}
      <section id="veranstaltungen" className="container mx-auto p-6">
        <h2 className="mb-8 text-3xl font-bold tracking-tight">Kommende Veranstaltungen</h2>
        <div className="max-w-md">
          {knallbonbonEvents.docs.length > 0 ? (
            knallbonbonEvents.docs.map((event) => <EventCard key={event.id} event={event} />)
          ) : (
            <NoEventsCard />
          )}
        </div>
      </section>
    </section>
  )
}
