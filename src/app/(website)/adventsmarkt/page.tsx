// React and Next.js
import React from 'react'
import type { Metadata } from 'next'

// Third-party libraries
import { Snowflake, MapPin } from 'lucide-react'

// Payload CMS
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import config from '@payload-config'
import { CACHE_TAGS } from '@/utilities/core/revalidate'

// Custom Components
import { RichText } from '@/components/utils/RichText'
import Countdown from '@/components/common/Countdown'

// UI Components
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { SparklesCore } from '@/components/ui/sparkles'
import { formatDateLocale } from '@/components/common/formatDateLocale'
import { formatInTimeZone } from 'date-fns-tz/formatInTimeZone'
import { getServerSideURL } from '@/utilities/core/getURL'

const getData = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    return payload.findGlobal({
      slug: 'adventsmarkt',
    })
  },
  ['adventsmarkt'],
  { tags: [CACHE_TAGS.adventsmarkt, CACHE_TAGS.media] },
)

export async function generateMetadata(): Promise<Metadata> {
  const adventsmarkt = await getData()
  return {
    title: `${adventsmarkt.meta?.title} | ${process.env.NEXT_PUBLIC_SITE_NAME}`,
    description: `${adventsmarkt.meta?.description}`,
  }
}

export default async function Page() {
  const adventsmarkt = await getData()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: `Adventsmarkt ${formatDateLocale(adventsmarkt.startDate, 'yyyy')}`,
    startDate: formatInTimeZone(
      adventsmarkt.startDate,
      process.env.NEXT_PUBLIC_DEFAULT_TIMEZONE || 'UTC',
      'yyyy-MM-dd',
    ),
    endDate: formatInTimeZone(
      adventsmarkt.endDate,
      process.env.NEXT_PUBLIC_DEFAULT_TIMEZONE || 'UTC',
      'yyyy-MM-dd',
    ),
    location: {
      '@type': 'Place',
      name: 'kath. Kirche Dossenheim',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Schlüsselweg 5, 69221 Dossenheim',
        addressLocality: 'Dossenheim',
        postalCode: '69221',
        addressRegion: 'Baden-Württemberg',
        addressCountry: 'DE',
      },
    },
    eventStatus: 'https://schema.org/EventScheduled',
    description: `Die Tannenbaumaktion der ${process.env.NEXT_PUBLIC_SITE_NAME}`,
    organizer: {
      '@type': 'Organization',
      name: process.env.NEXT_PUBLIC_SITE_NAME,
      url: getServerSideURL(),
    },
  }

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      {/* Hero Section */}
      <div className="relative flex w-full flex-col items-center justify-center overflow-hidden bg-radial from-red-700 from-40% to-red-900">
        <div className="absolute inset-0 h-screen w-full">
          <SparklesCore
            id="hero-sparkles"
            palette="snowfall"
            particles={{
              number: {
                value: 100,
              },
              move: {
                direction: 'bottom',
                enable: true,
                random: false,
                straight: false,
              },
              opacity: {
                value: { min: 0.1, max: 0.5 },
              },
              size: {
                value: { min: 1, max: 10 },
              },
              wobble: {
                distance: 20,
                enable: true,
                speed: {
                  min: -5,
                  max: 5,
                },
              },
            }}
            className="h-full w-full"
          />
        </div>
        <div className="relative container mx-auto flex flex-col items-center justify-center gap-8 px-6 py-24">
          {/* Main Title */}
          <div className="flex flex-col items-center justify-center gap-4 text-center text-white">
            <h1 className="text-5xl font-bold md:text-6xl lg:text-7xl">
              Adventsmarkt {formatDateLocale(adventsmarkt.startDate, 'yyyy')}
            </h1>
            <div className="flex flex-col items-center justify-center gap-2">
              <div className="flex flex-col items-center justify-center text-2xl font-medium md:flex-row md:gap-2 md:text-3xl">
                {formatDateLocale(adventsmarkt.startDate, 'd. MMMM')} bis{' '}
                {formatDateLocale(adventsmarkt.endDate, 'd. MMMM yyyy')}
              </div>
              <div className="flex flex-col items-center justify-center gap-2 md:flex-row">
                <MapPin className="size-6" />
                <span>Vorplatz der kath. Kirche in Dossenheim</span>
              </div>
            </div>
          </div>
          <div>
            <Countdown targetDate={adventsmarkt.startDate} textColor="text-white" />
          </div>
          <Card className="w-full max-w-3xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Snowflake className="size-6" />
                Informationen
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-6 md:flex-row">
              <Card className="w-full">
                <CardHeader>
                  <CardTitle>{formatDateLocale(adventsmarkt.startDate, 'EEEE, d. MMMM')}</CardTitle>
                  <CardDescription>
                    Start: {formatDateLocale(adventsmarkt.saturdayTimes.startTime, 'HH:mm')} Uhr
                  </CardDescription>
                  <CardDescription>
                    Ende: {formatDateLocale(adventsmarkt.saturdayTimes.endTime, 'HH:mm')} Uhr
                  </CardDescription>
                </CardHeader>
              </Card>
              <Card className="w-full">
                <CardHeader>
                  <CardTitle>{formatDateLocale(adventsmarkt.endDate, 'EEEE, d. MMMM')}</CardTitle>
                  <CardDescription>
                    Start: {formatDateLocale(adventsmarkt.sundayTimes.startTime, 'HH:mm')} Uhr
                  </CardDescription>
                  <CardDescription>
                    Ende: {formatDateLocale(adventsmarkt.sundayTimes.endTime, 'HH:mm')} Uhr
                  </CardDescription>
                </CardHeader>
              </Card>
            </CardContent>
            <CardContent>
              <RichText data={adventsmarkt.content} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
