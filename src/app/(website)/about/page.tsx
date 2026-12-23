// React and Next.js
import type { Metadata } from 'next'

// Payload CMS
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import config from '@payload-config'
import { CACHE_TAGS } from '@/utilities/core/revalidate'

// UI Components
import { Card, CardContent } from '@/components/ui/card'

// Custom Components
import { RichText } from '@/components/utils/RichText'
import CtaSection from '@/app/(website)/_components/home/CtaSection'

const getAbout = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    return payload.findGlobal({
      slug: 'about',
    })
  },
  ['about'],
  { tags: [CACHE_TAGS.about, CACHE_TAGS.media] },
)

export function generateMetadata(): Metadata {
  return {
    title: `Über uns | ${process.env.NEXT_PUBLIC_SITE_NAME}`,
    description: `Erfahre mehr über die ${process.env.NEXT_PUBLIC_SITE_NAME}`,
  }
}

export default async function Page() {
  const about = await getAbout()

  return (
    <>
      <section className="bg-primary text-primary-foreground relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="bg-secondary/40 absolute -top-24 -left-24 size-64 rounded-full blur-3xl" />
          <div className="bg-bdkj-yellow/30 absolute -right-16 -bottom-24 size-72 rounded-full blur-3xl" />
          <div className="border-bdkj-yellow/50 absolute top-[20%] right-[12%] hidden size-20 rotate-12 rounded-3xl border-4 md:block" />
          <div className="border-secondary/50 absolute bottom-[20%] left-[10%] hidden size-14 -rotate-12 rounded-full border-4 md:block" />
        </div>

        <div className="relative container mx-auto px-4 py-16 text-center lg:py-24">
          <h1 className="mx-auto max-w-3xl text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Über uns
          </h1>
          <p className="text-primary-foreground/90 mx-auto mt-5 max-w-2xl text-lg text-pretty sm:text-xl">
            Wer wir sind, was uns bewegt und wofür wir stehen.
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <Card className="mx-auto max-w-3xl gap-0 py-0">
            <CardContent className="px-6 py-6 sm:px-8 sm:py-8">
              <div className="payload-richtext wrap-break-word">
                <RichText data={about.content} />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <CtaSection />
    </>
  )
}
