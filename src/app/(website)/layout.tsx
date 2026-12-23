// React and Next.js
import React, { ReactNode } from 'react'
import type { Metadata } from 'next'
import Script from 'next/script'

// Custom Components
import Footer from '@/components/layout/Footer'
import Navbar from '@/components/layout/Navbar'
import { ThemeProvider } from '@/components/common/theme-provider'
import { TooltipProvider } from '@/components/ui/tooltip'

// Styles
import '@/styles/globals.css'

// Fonts
import { Caveat } from 'next/font/google'
import { Geist, Geist_Mono } from 'next/font/google'
import { WebVitals } from '@/utilities/client/web-vitals'
import { getServerSideURL } from '@/utilities/core/getURL'
import { Toaster } from 'sonner'

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-caveat',
  display: 'swap',
  preload: true,
})
const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
})

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
})

export function generateMetadata(): Metadata {
  return {
    metadataBase: new URL(getServerSideURL()),
    title: `${process.env.NEXT_PUBLIC_SITE_NAME}`,
    description: `Die ${process.env.NEXT_PUBLIC_SITE_NAME} ist ein katholischer Jugendverband in Dossenheim`,
    openGraph: {
      title: `${process.env.NEXT_PUBLIC_SITE_NAME}`,
      description: `Die ${process.env.NEXT_PUBLIC_SITE_NAME} ist ein katholischer Jugendverband in Dossenheim`,
      url: '/',
      siteName: `${process.env.NEXT_PUBLIC_SITE_NAME}`,
      locale: 'de_DE',
      type: 'website',
    },
  }
}

export default async function layout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="de"
      className={`${caveat.variable} ${geist.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <Script
          strategy="lazyOnload"
          src="https://umami.kjg-dossenheim.org/getinfo"
          data-website-id="28ba9cdf-64ba-4208-b563-ae563b100185"
        />
      </head>
      <body>
        {process.env.NODE_ENV === 'development' && <WebVitals />}
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>
            <Navbar />
            <main className="relative min-h-svh">{children}</main>
            <Toaster />
            <Toaster id="form" richColors />
            <Footer />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
