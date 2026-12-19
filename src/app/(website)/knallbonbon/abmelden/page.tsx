import React from 'react'
import dynamic from 'next/dynamic'
import type { Metadata } from 'next'

const KnallbonbonAbmeldenForm = dynamic(
  () => import('./form').then((mod) => ({ default: mod.KnallbonbonAbmeldenForm })),
  {
    loading: () => <div className="text-muted-foreground py-8 text-center">Lädt...</div>,
  },
)

export function generateMetadata(): Metadata {
  return {
    title: 'Von Knallbonbon abmelden | ' + process.env.NEXT_PUBLIC_SITE_NAME,
    description: 'Melden Sie sich von einem Knallbonbon Event ab',
  }
}

export default function KnallbonbonAbmeldenPage() {
  return (
    <section className="container mx-auto max-w-2xl px-4 py-12 lg:py-16">
      <KnallbonbonAbmeldenForm />
    </section>
  )
}
