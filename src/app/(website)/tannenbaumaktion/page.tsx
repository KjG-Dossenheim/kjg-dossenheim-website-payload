// React and Next.js
import React from 'react'
import Link from 'next/link'

// Third-party libraries
import { RichText } from '@payloadcms/richtext-lexical/react'
import { TreePine } from 'lucide-react'

// Payload CMS
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import config from '@payload-config'
import { CACHE_TAGS } from '@/utilities/core/revalidate'

// UI Components
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { buttonVariants } from '@/components/ui/button'
import VerkaufsstellenCard from './VerkaufsstellenCard'

// Types
import type { Metadata } from 'next'
import { formatDateLocale } from '@/components/common/formatDateLocale'
import { formatInTimeZone } from 'date-fns-tz/formatInTimeZone'
import Countdown from '@/components/common/Countdown'
import { getServerSideURL } from '@/utilities/core/getURL'

const getData = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    return payload.findGlobal({
      slug: 'tannenbaumaktion',
    })
  },
  ['tannenbaumaktion'],
  { tags: [CACHE_TAGS.tannenbaumaktion, CACHE_TAGS.media] },
)

export async function generateMetadata(): Promise<Metadata> {
  const tannenbaumaktion = await getData()
  return {
    title: `${tannenbaumaktion.meta?.title} | ${process.env.NEXT_PUBLIC_SITE_NAME}`,
    description: `${tannenbaumaktion.meta?.description}`,
  }
}

export default async function Page() {
  const tannenbaumaktion = await getData()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: `Tannenbaumaktion ${formatDateLocale(tannenbaumaktion.startDate, 'yyyy')}`,
    startDate: formatInTimeZone(
      tannenbaumaktion.startDate,
      process.env.NEXT_PUBLIC_DEFAULT_TIMEZONE || 'UTC',
      "yyyy-MM-dd'T'HH:mm:ssxxx",
    ),
    location: {
      '@type': 'Place',
      name: 'Dossenheim',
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
    <section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <div className="flex flex-col gap-4 p-6 py-20">
        <h1 className="text-center text-3xl font-bold sm:text-5xl">Tannenbaumaktion</h1>
        <h2 className="text-center text-lg sm:text-2xl">
          {formatDateLocale(tannenbaumaktion.startDate, 'EEEE, d. MMMM yyyy')} ab{' '}
          {formatDateLocale(tannenbaumaktion.startDate, 'H:mm')} Uhr
        </h2>
        <Countdown targetDate={tannenbaumaktion.startDate} />
      </div>
      <section className="container mx-auto p-6" id="verkaufstellen">
        <VerkaufsstellenCard vekaufsort={tannenbaumaktion.vekaufsort} />
      </section>
      <section className="from-primary/10 to-secondary/10 bg-linear-to-r py-16 md:py-24">
        <div className="container mx-auto flex flex-col items-center gap-6 px-6 text-center">
          <div className="bg-primary/10 text-primary flex size-14 items-center justify-center rounded-full">
            <TreePine className="size-7" />
          </div>
          <h2 className="text-3xl font-bold sm:text-5xl">Baum nicht abgeholt?</h2>
          <Link href="/tannenbaumaktion/melden" className={buttonVariants({ size: 'lg' })}>
            Jetzt melden
          </Link>
        </div>
      </section>
      <section className="mx-auto max-w-(--breakpoint-md) p-6">
        <h1 className="pb-5 text-center text-3xl font-bold">FAQ</h1>
        <Accordion>
          {tannenbaumaktion.fragen.map((fragen) => (
            <AccordionItem key={fragen.id} value={fragen.id ?? ''}>
              <AccordionTrigger>{fragen.frage}</AccordionTrigger>
              <AccordionContent>
                <RichText data={fragen.answer} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </section>
  )
}
