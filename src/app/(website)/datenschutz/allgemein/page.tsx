import React from 'react'
import { RichText } from '@/components/utils/RichText'
import { getRechtliches } from '@/utilities/domain/rechtliches'

export default async function Page() {
  const rechtliches = await getRechtliches()

  return (
    <section className="container mx-auto p-6">
      <RichText data={rechtliches.datenschutz.allgemein.text} />
    </section>
  )
}
