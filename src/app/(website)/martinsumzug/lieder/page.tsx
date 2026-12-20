// ⬇️ ISR-Zeit (in Sekunden) einstellen
export const revalidate = 60 // 1 Minute

// React and Next.js
import React from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'

// Icons
import { ArrowLeft, Music } from 'lucide-react'

// UI Components
import { SongListItem } from '@/components/song/SongListItem'

// Utilities
import { formatDateLocale } from '@/components/common/formatDateLocale'
import { getMartinsumzugSongData, getMartinsumzugSongs } from '@/utilities/songs'
import { getServerSideURL } from '@/utilities/getURL'

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: `Lieder zum Martinsumzug | ${process.env.NEXT_PUBLIC_SITE_NAME}`,
    description: `Alle Lieder zum Martinsumzug der ${process.env.NEXT_PUBLIC_SITE_NAME} auf einen Blick. Die Liedtexte sind am Umzugstag verfügbar.`,
    alternates: {
      canonical: '/martinsumzug/lieder',
    },
  }
}

/**
 * Übersicht aller Martinsumzug-Lieder.
 *
 * Bewusst ganzjährig erreichbar: Titel und Interpreten dürfen vorab sichtbar sein,
 * gesperrt sind außerhalb des Umzugstags nur die Liedtexte auf der Liedseite.
 */
export default async function LiederPage() {
  const [{ isToday, startDate }, songs] = await Promise.all([
    getMartinsumzugSongData(),
    getMartinsumzugSongs(),
  ])

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Lieder zum Martinsumzug',
    numberOfItems: songs.length,
    itemListElement: songs.map((song, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: song.title,
      url: `${getServerSideURL()}/martinsumzug/lieder/${song.slug}`,
    })),
  }

  return (
    <div className="bg-muted/30 min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <section className="relative overflow-hidden bg-neutral-950 px-4 py-16 text-white md:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="bg-bdkj-yellow/15 absolute -top-24 -left-16 size-80 rounded-full blur-3xl" />
          <div className="bg-bordeaux/20 absolute -right-16 -bottom-24 size-80 rounded-full blur-3xl" />
        </div>
        <div className="relative container mx-auto max-w-3xl">
          <Link
            href="/martinsumzug"
            className="inline-flex items-center gap-1.5 text-sm text-white/75 transition-colors hover:text-white"
          >
            <ArrowLeft className="size-4" />
            Zum Martinsumzug
          </Link>
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight md:text-4xl">
            Lieder zum Martinsumzug
          </h1>
          {startDate && (
            <p className="mt-2 text-white/80">
              {formatDateLocale(startDate, 'EEEE, d. MMMM yyyy')}
            </p>
          )}
        </div>
      </section>

      <main className="container mx-auto max-w-3xl px-4 py-12">
        {songs.length === 0 ? (
          <div className="border-muted-foreground/25 bg-background rounded-xl border-2 border-dashed p-12 text-center">
            <div className="bg-bdkj-yellow/20 mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
              <Music className="text-foreground h-6 w-6" />
            </div>
            <h2 className="mb-2 text-lg font-semibold">Noch keine Lieder</h2>
            <p className="text-muted-foreground">
              Es wurden noch keine Lieder für den Martinsumzug hinterlegt.
            </p>
          </div>
        ) : (
          <>
            <div className="bg-background ring-foreground/10 rounded-xl p-3 ring-1">
              <ul className="flex flex-col gap-2">
                {songs.map((song) => (
                  <li key={song.slug}>
                    <SongListItem song={song} />
                  </li>
                ))}
              </ul>
            </div>
            {!isToday && (
              <p className="text-muted-foreground mt-6 text-sm">
                Die Liedertexte sind am Umzugstag verfügbar.
              </p>
            )}
          </>
        )}
      </main>
    </div>
  )
}
