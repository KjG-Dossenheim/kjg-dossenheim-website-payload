import React from 'react'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getRechtliches } from '@/utilities/domain/rechtliches'

export default async function Page() {
  const rechtliches = await getRechtliches()

  return (
    <section className="container mx-auto p-6">
      <RichText data={rechtliches.datenschutz.sommerfreizeit.text} />
    </section>
  )
}
