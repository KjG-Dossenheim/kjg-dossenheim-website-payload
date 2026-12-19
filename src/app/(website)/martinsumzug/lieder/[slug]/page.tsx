// ⬇️ ISR-Zeit (in Sekunden) einstellen
export const revalidate = 60 // 1 Minute

// React and Next.js
import React from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'

// Icons
import { ArrowLeft, Lock, Music } from 'lucide-react'

// UI Components
import { Card, CardContent } from '@/components/ui/card'
import { SongLyrics } from '@/components/song/SongLyrics'

// Utilities
import { getMartinsumzugSongData, getMartinsumzugSongs, getSongBySlug } from '@/utilities/songs'

// Generate metadata for SEO
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const song = await getSongBySlug(slug)

  if (!song) {
    return {
      title: 'Lied nicht gefunden',
    }
  }

  return {
    title: `${song.title} - Martinsumzug Lieder | ${process.env.NEXT_PUBLIC_SITE_NAME}`,
    description: song.artist
      ? `${song.title} von ${song.artist} - Liedtext für den Martinsumzug`
      : `${song.title} - Liedtext für den Martinsumzug`,
    alternates: {
      canonical: `/martinsumzug/lieder/${song.slug}`,
    },
    openGraph: {
      title: song.title,
      description: song.artist ? `Von ${song.artist}` : undefined,
    },
  }
}

// Create a React component for the song page
export default async function SongPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [{ isToday }, song] = await Promise.all([getMartinsumzugSongData(), getSongBySlug(slug)])

  // Nur Lieder, die im Martinsumzug-Global ausgewählt sind, haben eine Seite.
  if (!song) return notFound()

  const meta = [song.artist, song.year].filter(Boolean).join(' · ')

  // Bewusst ohne `lyrics.text`: der Liedtext ist urheberrechtlich geschützt und
  // soll nicht zusätzlich in den strukturierten Daten landen.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MusicComposition',
    name: song.title,
    composer: song.artist ? { '@type': 'Person', name: song.artist } : undefined,
    datePublished: song.year ? String(song.year) : undefined,
    inLanguage: 'de',
  }

  return (
    <div className="bg-muted/30 min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <section className="relative overflow-hidden bg-neutral-950 px-4 py-12 text-white md:py-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="bg-bdkj-yellow/15 absolute -top-24 -right-16 size-80 rounded-full blur-3xl" />
          <div className="bg-bordeaux/20 absolute -bottom-24 -left-16 size-80 rounded-full blur-3xl" />
        </div>
        <div className="relative container mx-auto max-w-2xl">
          <Link
            href="/martinsumzug/lieder"
            className="inline-flex items-center gap-1.5 text-sm text-white/75 transition-colors hover:text-white"
          >
            <ArrowLeft className="size-4" />
            Alle Lieder
          </Link>

          <div className="mt-6 flex items-start gap-4">
            <span className="bg-bdkj-yellow/20 flex size-12 shrink-0 items-center justify-center rounded-xl">
              <Music className="text-bdkj-yellow size-6" aria-hidden="true" />
            </span>
            <header>
              <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{song.title}</h1>
              {meta && <p className="mt-2 text-white/80">{meta}</p>}
            </header>
          </div>
        </div>
      </section>

      <article className="container mx-auto max-w-2xl px-4 py-10">
        <Card className="gap-0 py-0">
          <CardContent className="px-6 py-6 sm:px-8 sm:py-8">
            {isToday ? (
              <SongLyrics lyrics={song.lyrics} />
            ) : (
              /*
               * Außerhalb des Umzugstags bleibt die Seite erreichbar, nur der Text
               * fehlt — so sind Lied und Angaben schon vorab auffindbar.
               */
              <div className="border-muted-foreground/25 rounded-lg border-2 border-dashed p-12 text-center">
                <div className="bg-bdkj-yellow/20 mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
                  <Lock className="text-foreground h-6 w-6" />
                </div>
                <h2 className="mb-2 text-lg font-semibold">Liedtext noch nicht verfügbar</h2>
                <p className="text-muted-foreground">
                  Der Liedtext wird am Umzugstag freigeschaltet.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {song.copyright && (
          <footer className="text-muted-foreground mt-8 border-t pt-4 text-xs">
            {song.copyright}
          </footer>
        )}
      </article>
    </div>
  )
}

export async function generateStaticParams() {
  // Nur Lieder, die im Martinsumzug-Global ausgewählt sind.
  const songs = await getMartinsumzugSongs()

  return songs.map((song) => ({
    slug: song.slug,
  }))
}
