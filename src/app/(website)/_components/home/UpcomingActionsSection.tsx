import React from 'react'
import Link from 'next/link'
import { ArrowRight, Calendar, MapPin } from 'lucide-react'

import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDateLocale } from '@/components/common/formatDateLocale'
import { cn } from '@/lib/utils'

export interface HomeAction {
  id: string | number
  title: string
  startDate: string
  endDate?: string | null
  description?: string | null
  location?: string | null
  url?: string | null
}

interface UpcomingActionsSectionProps {
  events: HomeAction[]
}

const DATE_BADGE_STYLES = [
  'bg-primary text-primary-foreground',
  'bg-bdkj-yellow text-neutral-900',
  'bg-bdkj-green text-white',
]

export default function UpcomingActionsSection({ events }: UpcomingActionsSectionProps) {
  return (
    <section className="py-12" id="aktionen">
      <div className="container mx-auto px-4">
        <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Nächste Aktionen</h2>
          </div>
          <Link
            href="/aktionen"
            className={cn(buttonVariants({ variant: 'outline' }), 'self-start sm:self-auto')}
            data-umami-event="Home Actions CTA: Alle Aktionen"
          >
            Alle Aktionen
            <ArrowRight data-icon="inline-end" />
          </Link>
        </div>

        {events.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event, index) => {
              const badgeClass = DATE_BADGE_STYLES[index % DATE_BADGE_STYLES.length]
              return (
                <Card key={event.id} className="relative flex h-full flex-col">
                  <CardHeader className="gap-3">
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={cn(
                          'inline-flex min-w-16 flex-col items-center rounded-lg px-3 py-1.5 shadow-sm',
                          badgeClass,
                        )}
                      >
                        <span className="text-[0.65rem] font-semibold tracking-wide uppercase">
                          {formatDateLocale(event.startDate, 'MMM')}
                        </span>
                        <span className="text-xl leading-none font-extrabold">
                          {formatDateLocale(event.startDate, 'd')}
                        </span>
                      </div>
                      {event.location && (
                        <span className="text-muted-foreground inline-flex items-center gap-1.5 text-right text-sm">
                          <MapPin className="size-4 shrink-0" />
                          {event.location}
                        </span>
                      )}
                    </div>
                    <CardTitle className="text-xl">{event.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="grow">
                    {event.description ? (
                      <p className="text-muted-foreground line-clamp-3 text-sm leading-relaxed">
                        {event.description}
                      </p>
                    ) : (
                      <p className="text-muted-foreground text-sm">
                        {formatDateLocale(event.startDate, 'EEEE, d. MMMM yyyy')}
                      </p>
                    )}
                  </CardContent>
                  <CardFooter>
                    {event.url ? (
                      <Link
                        href={event.url}
                        className={buttonVariants({ variant: 'link' })}
                        data-umami-event="Home Event More Info CTA"
                        data-umami-event-event={event.title}
                      >
                        Mehr erfahren
                        <ArrowRight data-icon="inline-end" />
                      </Link>
                    ) : (
                      <Link href="/aktionen" className={buttonVariants({ variant: 'link' })}>
                        Zum Kalender
                        <ArrowRight data-icon="inline-end" />
                      </Link>
                    )}
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card className="border-muted-foreground/25 border-2 border-dashed bg-transparent shadow-none ring-0">
            <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
              <Calendar className="text-muted-foreground size-8" />
              <p className="text-muted-foreground">
                Aktuell sind keine Aktionen geplant. Schau bald wieder vorbei!
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </section>
  )
}
