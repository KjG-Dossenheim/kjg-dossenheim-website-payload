// React and Next.js
import React from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import type { Song } from '@/payload-types'

// Payload CMS
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import config from '@payload-config'
import { CACHE_TAGS } from '@/utilities/core/revalidate'
import { RichText } from '@payloadcms/richtext-lexical/react'

// UI Components
import { ArrowRight, MapPin, Music } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ShootingStars } from '@/components/ui/shooting-stars'
import { StarsBackground } from '@/components/ui/stars-background'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// Custom Components
import Countdown from '@/components/common/Countdown'
import { formatDateLocale } from '@/components/common/formatDateLocale'
import { formatInTimeZone } from 'date-fns-tz'
import { MartinsumzugMap } from './MartinsumzugMap'

// Utilities
import { isMartinsumzugToday, MARTINSUMZUG_DEFAULT_ROUTE } from '@/utilities/domain/martinsumzug'
import { getWalkingRoute } from '@/utilities/integrations/valhalla'
import { getServerSideURL } from '@/utilities/core/getURL'

export const revalidate = 300 // Revalidate every 5 minutes

export function generateMetadata(): Metadata {
  return {
    title: `Martinsumzug | ${process.env.NEXT_PUBLIC_SITE_NAME}`,
    description: `Der Martinsumzug der ${process.env.NEXT_PUBLIC_SITE_NAME}`,
  }
}

const getMartinsumzugCached = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    return payload.findGlobal({
      slug: 'martinsumzug',
    })
  },
  ['martinsumzug-global'],
  { tags: [CACHE_TAGS.martinsumzug, CACHE_TAGS.media] },
)

export default async function Page() {
  const martinsumzug = await getMartinsumzugCached()

  /*
   * The walking route is resolved here rather than in the map component: the
   * routing API then never has to send CORS headers, and Next.js caches the
   * response with the page instead of calling upstream on every visit.
   *
   * Each point falls back to the coordinate the map used to hardcode, so a
   * point field that was never filled in can't strip the route from the map.
   * `route` itself is optional too: documents saved before the "Strecke" tab
   * existed carry no `route` group at all.
   */
  const routeStart = martinsumzug.route?.startLocation ?? MARTINSUMZUG_DEFAULT_ROUTE.start
  const routeVia = martinsumzug.route?.viaLocation ?? MARTINSUMZUG_DEFAULT_ROUTE.via
  const routeEnd = martinsumzug.route?.endLocation ?? MARTINSUMZUG_DEFAULT_ROUTE.end
  const route = await getWalkingRoute([routeStart, routeVia, routeEnd])

  // `songs` is a populated relationship, but Payload still types it as a union
  // with the raw IDs — keep only the documents we can link to.
  const songs = martinsumzug.songs.filter(
    (song): song is Song => typeof song === 'object' && song !== null,
  )

  // The song pages only resolve on the day of the event.
  const isToday = isMartinsumzugToday(martinsumzug.startDate)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: `Martinsumzug ${formatDateLocale(martinsumzug.startDate, 'yyyy')}`,
    startDate: formatInTimeZone(
      martinsumzug.startDate,
      process.env.NEXT_PUBLIC_DEFAULT_TIMEZONE || 'UTC',
      "yyyy-MM-dd'T'HH:mm:ssxxx",
    ),
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place',
      name: 'Dossenheim',
    },
    description: `Der Martinsumzug der ${process.env.NEXT_PUBLIC_SITE_NAME}`,
    organizer: {
      '@type': 'Organization',
      name: process.env.NEXT_PUBLIC_SITE_NAME,
      url: getServerSideURL(),
    },
  }

  return (
    <section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      {/* Hero Section */}
      <section className="relative flex min-h-screen w-full flex-col items-center justify-center gap-8 overflow-hidden bg-neutral-950 px-6 py-24 text-white">
        <div className="relative z-10 flex flex-col items-center justify-center gap-5 text-center text-white">
          <h1 className="max-w-4xl text-4xl leading-tight font-extrabold tracking-tight text-balance md:text-6xl">
            Martinsumzug {formatDateLocale(martinsumzug.startDate, 'yyyy')}
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-white/85 sm:text-xl">
            {formatDateLocale(martinsumzug.startDate, 'EEEE, d. MMMM')}
            {' ab '}
            {formatDateLocale(martinsumzug.startDate, 'HH:mm')} Uhr
          </p>
          <div className="mt-2">
            <Countdown targetDate={martinsumzug.startDate} />
          </div>
          <div className="mt-4 flex w-full flex-col gap-4 sm:w-auto sm:flex-row sm:justify-center">
            <a
              href="#route"
              className={cn(
                buttonVariants({ size: 'lg' }),
                'bg-bdkj-yellow hover:bg-bdkj-yellow/85 h-12 gap-2 px-6 text-base text-neutral-900',
              )}
            >
              <MapPin className="size-4" aria-hidden="true" />
              Route ansehen
            </a>
            {songs.length > 0 && (
              <a
                href="#lieder"
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'lg' }),
                  'h-12 gap-2 border-white/40 bg-transparent px-6 text-base text-white hover:bg-white/10 hover:text-white',
                )}
              >
                <Music className="size-4" aria-hidden="true" />
                Lieder
              </a>
            )}
          </div>
        </div>

        <ShootingStars
          minSpeed={10}
          maxSpeed={30}
          minDelay={1200}
          maxDelay={4200}
          starColor="#F7C948"
          trailColor="#F97316"
          starWidth={10}
          starHeight={1}
        />
        <StarsBackground
          starDensity={0.0005}
          allStarsTwinkle={true}
          twinkleProbability={0.7}
          minTwinkleSpeed={0.5}
          maxTwinkleSpeed={1}
        />
      </section>

      <section id="info" className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <Card className="mx-auto max-w-3xl">
            <CardHeader>
              <h2 className="flex items-center gap-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                <span className="bg-primary h-8 w-1 rounded-full" aria-hidden="true" />
                Über die Veranstaltung
              </h2>
            </CardHeader>
            <CardContent>
              <div className="payload-richtext wrap-break-word">
                <RichText data={martinsumzug.content} />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section id="route" className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Der Umzugsweg</h2>
          </div>

          <Card className="mx-auto w-full max-w-5xl gap-0 overflow-hidden py-0">
            <MartinsumzugMap
              className="h-100 md:h-140"
              route={route}
              start={routeStart}
              end={routeEnd}
            />
          </Card>
        </div>
      </section>

      {songs.length > 0 && (
        <section id="lieder" className="py-16 lg:py-24">
          <div className="container mx-auto px-4">
            <div className="mx-auto mb-10 flex max-w-5xl flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Lieder zum Martinsumzug
                </h2>
              </div>
              <Link
                href="/martinsumzug/lieder"
                className={cn(
                  buttonVariants({ variant: 'outline' }),
                  'gap-2 self-start sm:self-auto',
                )}
              >
                Alle Lieder
                <ArrowRight data-icon="inline-end" />
              </Link>
            </div>

            <div className="mx-auto grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {songs.map((song) => {
                const meta = [song.artist, song.year].filter(Boolean).join(' · ')
                return (
                  <Link key={song.id} href={`/martinsumzug/lieder/${song.slug}`} className="group">
                    <Card className="h-full transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl">
                      <CardContent className="flex items-start gap-3">
                        <span className="bg-bdkj-yellow/25 text-foreground flex size-10 shrink-0 items-center justify-center rounded-xl">
                          <Music className="size-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <CardTitle className="text-lg leading-snug">{song.title}</CardTitle>
                          {meta && <p className="text-muted-foreground mt-1 text-sm">{meta}</p>}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                )
              })}
            </div>

            {!isToday && (
              <p className="text-muted-foreground mx-auto mt-6 max-w-5xl text-center text-sm">
                Die Liedertexte sind am Umzugstag verfügbar.
              </p>
            )}
          </div>
        </section>
      )}
    </section>
  )
}
