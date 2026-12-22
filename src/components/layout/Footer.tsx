import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import React from 'react'
import config from '@payload-config'
import Link from 'next/link'
import { CACHE_TAGS } from '@/utilities/revalidate'

import { SiWhatsapp, SiFacebook, SiInstagram } from '@icons-pack/react-simple-icons'

import { Mail, Phone } from 'lucide-react'

const getFooterCached = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    return payload.findGlobal({
      slug: 'footer',
    })
  },
  ['footer'],
  { tags: [CACHE_TAGS.footer] },
)

export default async function FooterServer() {
  const footer = await getFooterCached()

  return (
    <footer className="w-full p-6">
      <div className="flex flex-wrap gap-6 md:flex-row md:justify-between">
        <div className="">
          <div className="max-h-fit space-y-1">
            <h2 className="font-semibold uppercase">Spendenkonto</h2>
            <p className="font-mono">Katholische junge Gemeinde Dossenheim n.e.V.</p>
            <p className="font-mono">DE56 6725 0020 0009 3866 61</p>
            <p className="font-mono">SOLADES1HDB</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-6 md:flex-row md:justify-end">
          <div className="max-h-fit space-y-1">
            <h2 className="font-semibold uppercase">Folge uns</h2>
            <ul className="list-none space-y-2">
              {footer.socialLinks.map((socialLink) => (
                <li key={socialLink.id}>
                  <a href={socialLink.url} className="flex items-center gap-2 hover:underline">
                    {(() => {
                      const IconMap = {
                        SiWhatsapp: SiWhatsapp,
                        SiFacebook: SiFacebook,
                        SiInstagram: SiInstagram,
                      }
                      const IconComponent = IconMap[socialLink.icon]
                      return IconComponent ? <IconComponent className="size-4" /> : null
                    })()}
                    {socialLink.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="max-h-fit space-y-1">
            <h2 className="font-semibold uppercase">Kontakt</h2>
            <ul className="list-none space-y-2">
              <li>
                <a
                  href={`mailto:${footer.email}`}
                  className="flex items-center gap-2 hover:underline"
                >
                  <Mail className="size-4" />
                  E-Mail
                </a>
              </li>
              <li>
                <a href={`tel:${footer.phone}`} className="flex items-center gap-2 hover:underline">
                  <Phone className="size-4" /> Telefon
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${footer.whatsapp}`}
                  className="flex items-center gap-2 hover:underline"
                >
                  <SiWhatsapp className="size-4" /> WhatsApp
                </a>
              </li>
            </ul>
          </div>
          <div className="max-h-fit space-y-1">
            <h2 className="gap-2 font-semibold uppercase">Rechtliches</h2>
            <ul className="list-none space-y-2">
              <li>
                <a href="/agb" className="hover:underline">
                  AGB
                </a>
              </li>
              <li>
                <a href="/datenschutz" className="hover:underline">
                  Datenschutz
                </a>
              </li>
              <li>
                <a href="/impressum" className="hover:underline">
                  Impressum
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="pt-6">
        <span className="flex flex-wrap items-center justify-start gap-1">
          {new Date().getFullYear()} -
          <Link href="/" className="hover:underline">
            {process.env.NEXT_PUBLIC_SITE_FULLNAME}
          </Link>
        </span>
      </div>
    </footer>
  )
}
