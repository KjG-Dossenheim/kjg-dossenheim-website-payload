import React from 'react'
import Link from 'next/link'
import { Calendar, ChevronRight, Newspaper } from 'lucide-react'

import { buttonVariants } from '@/components/ui/button'
import Bildmarke from '@/graphics/logo/Bildmarke'
import { cn } from '@/lib/utils'
import type { Startseite } from '@/payload-types'

interface HeroSectionProps {
  headline: string
  subline: string
  neuigkeiten?: Startseite['neuigkeiten'] | null
}

export default function HeroSection({ headline, subline, neuigkeiten }: HeroSectionProps) {
  return (
    <section className="bg-primary text-primary-foreground relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="bg-secondary/40 absolute -top-24 -left-24 size-72 rounded-full blur-3xl" />
        <div className="bg-bdkj-yellow/30 absolute top-1/3 -right-20 size-80 rounded-full blur-3xl" />
        <div className="bg-bdkj-green/20 absolute -bottom-32 left-1/4 size-96 rounded-full blur-3xl" />
        <div className="border-bdkj-yellow/50 absolute top-[15%] right-[12%] hidden size-24 rotate-12 rounded-3xl border-4 md:block" />
        <div className="border-secondary/50 absolute bottom-[18%] left-[10%] hidden size-16 -rotate-12 rounded-full border-4 md:block" />
        <div className="bg-bdkj-yellow/60 absolute top-[30%] left-[6%] hidden h-2 w-24 rotate-6 rounded-full lg:block" />
        <div className="bg-secondary/60 absolute right-[8%] bottom-[28%] hidden h-2 w-16 -rotate-6 rounded-full lg:block" />
      </div>

      <div className="relative container mx-auto flex min-h-[70svh] flex-col items-center justify-center px-4 py-20 text-center lg:min-h-[75svh] lg:py-28">
        {neuigkeiten?.enabled && (
          <Link
            href={neuigkeiten.link}
            className="group bg-background text-foreground ring-foreground/10 mb-8 inline-flex max-w-full items-center gap-2 rounded-full px-4 py-2 text-sm font-medium shadow-lg ring-1 transition-transform hover:-translate-y-0.5"
          >
            <Newspaper className="text-primary size-4 shrink-0" />
            <span className="text-primary text-xs font-bold tracking-[0.16em] uppercase">
              Neuigkeiten
            </span>
            <span className="truncate">{neuigkeiten.title}</span>
            <ChevronRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}

        <h1 className="max-w-4xl text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl lg:text-7xl">
          {headline}
        </h1>

        <p className="text-primary-foreground/90 mt-6 max-w-2xl text-lg text-pretty sm:text-xl">
          {subline}
        </p>

        <div className="mt-10 flex w-full flex-col gap-4 sm:w-auto sm:flex-row sm:justify-center">
          <Link
            href="/aktionen"
            className={cn(
              buttonVariants({ size: 'lg' }),
              'bg-background text-primary hover:bg-background/90 h-12 gap-2 px-6 text-base has-data-[icon=inline-end]:pr-6',
            )}
            data-umami-event="Home Hero CTA: Aktionen"
          >
            Unsere Aktionen
            <Calendar data-icon="inline-end" />
          </Link>
          <Link
            href="/about/"
            className={cn(
              buttonVariants({ variant: 'outline', size: 'lg' }),
              'border-primary-foreground/60 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground h-12 gap-2 bg-transparent px-6 text-base has-data-[icon=inline-end]:pr-6',
            )}
            data-umami-event="Home Hero CTA: Über uns"
          >
            Über uns
            <ChevronRight data-icon="inline-end" />
          </Link>
        </div>
      </div>
    </section>
  )
}
