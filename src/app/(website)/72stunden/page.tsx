import React from 'react'

// Payload CMS
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import config from '@payload-config'
import { CACHE_TAGS } from '@/utilities/core/revalidate'
import Countdown from '@/components/common/Countdown'
import Logo72Stunden from './Logo72Stunden'
import { formatDateLocale } from '@/components/common/formatDateLocale'
import { formatInTimeZone } from 'date-fns-tz/formatInTimeZone'
import { buttonVariants } from '@/components/ui/button'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getServerSideURL } from '@/utilities/core/getURL'

const getData = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    return payload.findGlobal({
      slug: '72stunden',
    })
  },
  ['72stunden'],
  { tags: [CACHE_TAGS.aktion72Stunden, CACHE_TAGS.media] },
)

export default async function Aktion72StundenPage() {
  const aktion72Stunden = await getData()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: `Adventsmarkt ${formatDateLocale(aktion72Stunden.startDate, 'yyyy')}`,
    startDate: formatInTimeZone(
      aktion72Stunden.startDate,
      process.env.NEXT_PUBLIC_DEFAULT_TIMEZONE || 'UTC',
      'yyyy-MM-dd',
    ),
    endDate: formatInTimeZone(
      aktion72Stunden.endDate,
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="container mx-auto p-6">
        <Logo72Stunden className="mx-auto mb-8 h-auto max-w-sm" />
        <Countdown targetDate={aktion72Stunden.startDate} />
      </section>
      <section className="container mx-auto flex justify-center">
        <Link
          href="https://www.72stunden.de/"
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ size: 'lg' }) + 'bg-bdkj-green'}
        >
          Mehr erfahren <ArrowRight className="ml-2 size-4" />
        </Link>
      </section>
    </div>
  )
}
