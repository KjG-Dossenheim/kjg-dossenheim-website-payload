import React from 'react'
import Link from 'next/link'

// Lucide Icons
import { HandCoins, Signature } from 'lucide-react'

// UI Components
import { buttonVariants } from '@/components/ui/button'

// Utilities
import { cn } from '@/lib/utils'
import { PAYPAL_DONATE_URL } from '@/utilities/client/links'

// CTA Buttons Component
export const CTAButtons = React.memo(function CTAButtons({
  mobile = false,
  onNavigate,
}: {
  mobile?: boolean
  onNavigate?: () => void
}) {
  return (
    <>
      <Link
        href="/mitglied"
        aria-label="Mitglied werden"
        data-umami-event="Member CTA Navbar"
        onClick={onNavigate}
        className={cn(buttonVariants({ variant: 'default' }), mobile ? 'w-full' : undefined)}
      >
        <Signature data-icon="inline-start" />
        Mitglied werden
      </Link>
      <Link
        href={PAYPAL_DONATE_URL}
        target="_blank"
        rel="noreferrer"
        aria-label="Spenden über PayPal (öffnet in neuem Fenster)"
        data-umami-event="Donate CTA Navbar"
        onClick={onNavigate}
        className={cn(buttonVariants({ variant: 'outline' }), mobile ? 'w-full' : undefined)}
      >
        <HandCoins data-icon="inline-start" />
        Spenden
      </Link>
    </>
  )
})
