import React from 'react'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getRechtliches } from '@/utilities/domain/rechtliches'

export default async function Page() {
  const rechtliches = await getRechtliches()

  return (
    <section className="container mx-auto">
      <CardContent>
        <CardHeader>
          <CardTitle>Impressum</CardTitle>
        </CardHeader>
        <CardContent>
          <RichText data={rechtliches.impressum.text} />
        </CardContent>
      </CardContent>
    </section>
  )
}
