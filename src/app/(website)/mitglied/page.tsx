// External libraries
import React from 'react'
import dynamic from 'next/dynamic'
import type { Metadata } from 'next'

const MitgliedForm = dynamic(() => import('./form'), {
  loading: () => (
    <div className="mx-auto max-w-md">
      <div className="bg-muted h-96 animate-pulse rounded-xl" />
    </div>
  ),
})

export function generateMetadata(): Metadata {
  return {
    title: `Mitglied werden | ${process.env.NEXT_PUBLIC_SITE_NAME}`,
    description: `Stelle einen Antrag auf Mitgliedschaft bei der ${process.env.NEXT_PUBLIC_SITE_NAME}.`,
  }
}

export default function MitgliedPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <MitgliedForm />
    </div>
  )
}
