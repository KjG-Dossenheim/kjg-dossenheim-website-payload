import React from 'react'
import dynamic from 'next/dynamic'
import type { Metadata } from 'next'

const ContactForm = dynamic(() => import('./form'), {
  loading: () => (
    <div className="mx-auto max-w-lg">
      <div className="bg-muted h-96 animate-pulse rounded-xl" />
    </div>
  ),
})

export function generateMetadata(): Metadata {
  return {
    title: `Kontakt | ${process.env.NEXT_PUBLIC_SITE_NAME}`,
    description: `Kontaktiere die ${process.env.NEXT_PUBLIC_SITE_NAME} für Fragen, Anregungen oder Informationen.`,
  }
}

export default function KontaktPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <ContactForm />
    </div>
  )
}
