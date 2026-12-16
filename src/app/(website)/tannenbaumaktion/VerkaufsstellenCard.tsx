'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import ClientMap, { type Verkauf } from './ClientMap'

export default function VerkaufsstellenCard({ vekaufsort }: { vekaufsort: Verkauf[] }) {
  // Id of the currently opened accordion item — drives the map camera.
  const [selectedId, setSelectedId] = useState<string | null>(null)

  return (
    <Card className="mx-auto w-full gap-0 py-0 md:flex-row md:items-stretch">
      {/* Accordion column — CardHeader/CardContent keep their built-in `px-6`. */}
      <div className="flex flex-col gap-6 py-6 md:w-full md:max-w-md">
        <CardHeader>
          <h2 className="flex items-center gap-2 text-2xl font-semibold">
            <span className="bg-primary h-8 w-1 rounded-full"></span>
            Unsere Verkaufsstellen
          </h2>
        </CardHeader>
        <CardContent>
          <Accordion
            onValueChange={(value) => setSelectedId((value[0] as string | undefined) ?? null)}
          >
            {vekaufsort.map((verkaufsstelle) => (
              <AccordionItem key={verkaufsstelle.id} value={verkaufsstelle.id ?? ''}>
                <AccordionTrigger>{verkaufsstelle.name}</AccordionTrigger>
                <AccordionContent>{verkaufsstelle.adresse}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </div>
      {/* Map column — stretched to the accordion column's height from `md` up. */}
      <ClientMap className="md:min-w-0 md:flex-1" vekaufsort={vekaufsort} selectedId={selectedId} />
    </Card>
  )
}
