import React, { cache } from 'react'
import Link from 'next/link'

import { unstable_cache } from 'next/cache'

// Payload CMS
import { getPayload } from 'payload'
import config from '@payload-config'
import { CACHE_TAGS } from '@/utilities/core/revalidate'

// Lucide Icons
import { DynamicIcon } from 'lucide-react/dynamic'
import type { IconName } from 'lucide-react/dynamic'

// UI Components
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import { NavbarNavigationMenuLink } from './NavigationMenuLink'
import { CTAButtons } from './CTAButtons'
import { MobileNavigation } from './MobileNavigation'

// Custom Components
import { ModeToggle } from '@/components/common/theme-toggle'
import Wortmarke from '@/graphics/logo/Wortmarke'

// Types
import type { Header } from '@/payload-types'

// Type definitions
type NavigationItem = Header['navigation'][number]

// Type guard for navigation items with subNavigation
function hasSubNavigation(item: NavigationItem): item is NavigationItem & {
  subNavigation: NonNullable<NavigationItem['subNavigation']>
} {
  return Boolean(item.subNavigation && item.subNavigation.length > 0)
}

const getHeaderDataCached = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    return payload.findGlobal({ slug: 'header' })
  },
  ['header'],
  { tags: [CACHE_TAGS.header] },
)

const getHeaderData = cache(getHeaderDataCached)

// Logo Component
const NavbarLogo = React.memo(function NavbarLogo() {
  return (
    <Link
      href="/"
      className="flex items-center"
      aria-label="Zur Startseite"
      data-umami-event="Navbar Link: Startseite"
      data-umami-event-variant="Navbar Logo"
    >
      <Wortmarke className="h-8 w-auto" />
    </Link>
  )
})

// Desktop Actions Submenu Component
const ActionsSubmenu = React.memo(function ActionsSubmenu({
  aktionen,
}: {
  aktionen: Header['aktionen']
}) {
  return (
    <NavigationMenuContent>
      <div className="grid gap-2 p-3 md:min-w-95!">
        <NavbarNavigationMenuLink
          href="/aktionen"
          className="bg-muted/60 hover:bg-muted hover:text-accent-foreground flex flex-col gap-1 rounded-lg p-4 no-underline transition-colors"
        >
          <span className="text-base font-semibold">Jahresplan</span>
          <span className="text-muted-foreground text-sm">Alle geplanten Termine</span>
        </NavbarNavigationMenuLink>

        <ul className="grid gap-2 sm:grid-cols-2" role="list" aria-label="Aktionen Untermenü">
          {aktionen?.map((component) => (
            <li key={component.id}>
              <NavbarNavigationMenuLink
                href={component.url}
                aria-label={`${component.title} Aktion`}
                className="hover:bg-accent hover:text-accent-foreground flex h-full items-center gap-2 rounded-md p-3 no-underline transition-colors"
              >
                <DynamicIcon
                  name={component.icon as IconName}
                  className="size-4 shrink-0"
                  aria-hidden="true"
                />
                <span className="text-sm font-medium">{component.title}</span>
              </NavbarNavigationMenuLink>
            </li>
          ))}
        </ul>
      </div>
    </NavigationMenuContent>
  )
})

// Desktop Navigation Item Link Component
const DesktopNavigationLink = React.memo(function DesktopNavigationLink({
  item,
}: {
  item: NavigationItem
}) {
  return (
    <NavigationMenuItem>
      <NavbarNavigationMenuLink
        href={item.url}
        className="px-4"
        data-umami-event={`Navbar Link: ${item.title}`}
        data-umami-variant="Navbar Item"
      >
        {item.title}
      </NavbarNavigationMenuLink>
    </NavigationMenuItem>
  )
})

// Desktop Navigation Component
const DesktopNavigation = React.memo(function DesktopNavigation({
  headerData,
}: {
  headerData: Header
}) {
  return (
    <nav className="hidden items-center justify-between gap-4 lg:flex" aria-label="Hauptnavigation">
      <div className="flex items-center gap-4 xl:gap-6">
        <NavbarLogo />
        <NavigationMenu className="bg-background">
          <NavigationMenuList className="gap-1">
            <DesktopNavigationLink
              item={{
                id: 'startseite',
                title: 'Startseite',
                url: '/',
              }}
            />
            <NavigationMenuItem>
              <NavigationMenuTrigger data-umami-event="Navbar Link: Aktionen">
                Aktionen
              </NavigationMenuTrigger>
              <ActionsSubmenu aktionen={headerData.aktionen} />
            </NavigationMenuItem>
            {headerData.navigation.map((item) => (
              <DesktopMenuItem key={item.id || item.title} item={item} />
            ))}
          </NavigationMenuList>
        </NavigationMenu>
      </div>
      <div className="flex items-center gap-2">
        <ModeToggle />
        <CTAButtons />
      </div>
    </nav>
  )
})

// Main Navbar Component
export default async function Navbar() {
  const headerData = await getHeaderData()
  return (
    <section className="bg-background sticky top-0 z-50 border-b p-2" role="banner">
      <div className="lg:container lg:mx-auto">
        <DesktopNavigation headerData={headerData} />
        <MobileNavigation aktionen={headerData.aktionen} navigation={headerData.navigation} />
      </div>
    </section>
  )
}

// Desktop Menu Item Renderer
const DesktopMenuItem = React.memo(function DesktopMenuItem({ item }: { item: NavigationItem }) {
  if (hasSubNavigation(item)) {
    return (
      <NavigationMenuItem>
        <NavigationMenuTrigger>{item.title}</NavigationMenuTrigger>
        <NavigationMenuContent className="bg-popover text-popover-foreground">
          <div className="grid gap-1 p-2 md:min-w-70">
            {item.subNavigation.map((subItem) => (
              <NavbarNavigationMenuLink
                key={subItem.id || subItem.title}
                href={subItem.url}
                className="hover:bg-muted hover:text-accent-foreground flex flex-col gap-1 rounded-md p-3 leading-none no-underline transition-colors outline-none select-none"
                aria-label={subItem.title}
                data-umami-event={`Submenu Link: ${subItem.title}`}
              >
                <div className="text-muted-foreground text-xs font-semibold tracking-[0.18em] uppercase">
                  {subItem.label}
                </div>
                <div>
                  <div className="text-foreground text-sm font-semibold">{subItem.title}</div>
                </div>
              </NavbarNavigationMenuLink>
            ))}
          </div>
        </NavigationMenuContent>
      </NavigationMenuItem>
    )
  }

  return <DesktopNavigationLink item={item} />
})
