import React from 'react'
import Link from 'next/link'
import { HandCoins, Signature } from 'lucide-react'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { PAYPAL_DONATE_URL } from '@/utilities/client/links'

export default function CtaSection() {
  return (
    <section>
      <div className="relative container mx-auto px-4 py-16 lg:py-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
          <span className="bg-bdkj-green inline-block rotate-2 rounded-md px-3 py-1 text-xs font-bold tracking-[0.18em] text-white uppercase">
            Mach mit
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Lust, Teil der KjG zu werden?
          </h2>
          <p className="text-muted-foreground max-w-2xl text-lg">
            Ob als Mitglied, als Helfer:in bei unseren Aktionen oder mit einer Spende – wir freuen
            uns über jede Unterstützung.
          </p>
          <div className="mt-2 flex w-full flex-col gap-4 sm:w-auto sm:flex-row sm:justify-center">
            <Link
              href="/mitglied"
              className={cn(
                buttonVariants({ size: 'lg' }),
                'h-12 gap-2 px-6 text-base has-data-[icon=inline-start]:pl-6',
              )}
              data-umami-event="Home CTA: Mitglied werden"
            >
              <Signature data-icon="inline-start" />
              Mitglied werden
            </Link>
            <Link
              href={PAYPAL_DONATE_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="Spenden über PayPal (öffnet in neuem Fenster)"
              className={cn(
                buttonVariants({ variant: 'outline', size: 'lg' }),
                'h-12 gap-2 px-6 text-base has-data-[icon=inline-start]:pl-6',
              )}
              data-umami-event="Home CTA: Spenden"
            >
              <HandCoins data-icon="inline-start" />
              Spenden
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
