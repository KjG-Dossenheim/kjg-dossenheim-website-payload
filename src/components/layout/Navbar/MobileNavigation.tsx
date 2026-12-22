'use client'

import React, { useCallback, useState } from 'react'
import Link from 'next/link'

// Lucide Icons
import { Menu } from 'lucide-react'
import { DynamicIcon } from 'lucide-react/dynamic'
import type { IconName } from 'lucide-react/dynamic'

// UI Components
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'

// Custom Components
import { ModeToggle } from '@/components/common/theme-toggle'
import Wortmarke from '@/graphics/logo/Wortmarke'
import { CTAButtons } from './CTAButtons'

// Types
import type { Header } from '@/payload-types'

// Type definitions
type NavigationItem = Header['navigation'][number]

interface SubNavigationItem {
  label: string
  title: string
  link: string
  url: string
  id?: string | null
}

// Type guard for navigation items with subNavigation
function hasSubNavigation(item: NavigationItem): item is NavigationItem & {
  subNavigation: NonNullable<NavigationItem['subNavigation']>
} {
  return Boolean(item.subNavigation && item.subNavigation.length > 0)
}

// Mobile Actions Submenu Component
const MobileActionsSubmenu = React.memo(function MobileActionsSubmenu({
  aktionen,
  onNavigate,
}: {
  aktionen: Header['aktionen']
  onNavigate: () => void
}) {
  return (
    <AccordionItem value="Aktionen" className="border-b-0 [&_a]:no-underline!">
      <AccordionTrigger
        className="hover:bg-muted rounded-md px-3 py-2 text-base font-semibold hover:no-underline"
        aria-label="Aktionen Menü öffnen/schließen"
      >
        Aktionen
      </AccordionTrigger>
      <AccordionContent className="p-0 pt-2" aria-label="Aktionen Liste">
        <div className="flex flex-col gap-3">
          <Link
            href="/aktionen"
            className="bg-muted/60 hover:bg-muted flex flex-col gap-1 rounded-lg p-4 transition-colors"
            data-umami-event="Navbar Link: Aktionen Übersicht"
            onClick={onNavigate}
          >
            <span className="text-sm font-semibold">Jahresplan</span>
            <span className="text-muted-foreground text-sm">Alle geplanten Termine</span>
          </Link>

          <div className="grid gap-2">
            {aktionen?.map((subItem) => (
              <Link
                key={subItem.id}
                className="hover:bg-muted flex items-center gap-2 rounded-md px-3 py-2 transition-colors"
                href={subItem.url}
                aria-label={`${subItem.title} Aktion`}
                data-umami-event={`Submenu Link: ${subItem.title}`}
                onClick={onNavigate}
              >
                <DynamicIcon
                  name={subItem.icon as IconName}
                  className="size-4 shrink-0"
                  aria-hidden="true"
                />
                <span className="text-sm font-medium">{subItem.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  )
})

// Mobile Navigation Component
export const MobileNavigation = React.memo(function MobileNavigation({
  aktionen,
  navigation,
}: Pick<Header, 'aktionen' | 'navigation'>) {
  const [open, setOpen] = useState(false)
  const closeMenu = useCallback(() => setOpen(false), [])

  return (
    <div className="block lg:hidden">
      <nav className="flex items-center justify-between" aria-label="Mobile Navigation">
        <Link
          href="/"
          className="flex items-center gap-2 pl-2"
          aria-label="Zur Startseite"
          data-umami-event="Navbar Link: Startseite"
          data-umami-variant="Navbar Logo"
        >
          <Wortmarke className="h-8 w-auto" />
        </Link>
        <Sheet open={open} onOpenChange={setOpen}>
          <div className="flex items-center gap-2">
            <ModeToggle />
            <SheetTrigger
              render={
                <Button variant="outline" size="icon" aria-label="Menü öffnen">
                  <Menu data-icon="inline-start" />
                </Button>
              }
            />
          </div>
          <SheetContent aria-label="Mobile Navigationsmenü" className="flex flex-col gap-0 p-0">
            <SheetHeader className="border-b p-4">
              <SheetTitle>Menü</SheetTitle>
            </SheetHeader>
            <div className="flex flex-1 flex-col overflow-y-auto p-4">
              <div className="grid gap-2">
                <Link
                  href="/"
                  className="hover:bg-muted rounded-md px-3 py-2 text-base font-semibold transition-colors"
                  aria-label="Zur Startseite"
                  data-umami-event="Navbar Link: Startseite"
                  data-umami-variant="Navbar Item"
                  onClick={closeMenu}
                >
                  Startseite
                </Link>
              </div>
              <Accordion
                className="flex w-full flex-col gap-2 [&_a]:no-underline! [&_div[data-slot=accordion-item]]:border-b-0!"
                aria-label="Navigationsmenü"
              >
                <MobileActionsSubmenu aktionen={aktionen} onNavigate={closeMenu} />
                {navigation.map((item) => (
                  <MobileMenuItem
                    key={item.id || item.title}
                    item={item}
                    onNavigate={closeMenu}
                  />
                ))}
              </Accordion>
            </div>
            <SheetFooter className="border-t p-4">
              <CTAButtons mobile onNavigate={closeMenu} />
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </nav>
    </div>
  )
})

// Mobile Menu Item Renderer
const MobileMenuItem = React.memo(function MobileMenuItem({
  item,
  onNavigate,
}: {
  item: NavigationItem
  onNavigate: () => void
}) {
  if (hasSubNavigation(item)) {
    return (
      <AccordionItem value={item.title} className="border-b-0 [&_a]:!no-underline">
        <AccordionTrigger
          className="hover:bg-muted rounded-md p-0 text-base font-semibold hover:no-underline"
          aria-label={`${item.title} Menü öffnen/schließen`}
        >
          {item.title}
        </AccordionTrigger>
        <AccordionContent className="mt-2 p-0" role="list" aria-label={`${item.title} Untermenü`}>
          {item.subNavigation.map((subItem) => (
            <MobileSubMenuLink
              key={subItem.id || subItem.title}
              item={subItem}
              onNavigate={onNavigate}
            />
          ))}
        </AccordionContent>
      </AccordionItem>
    )
  }

  return (
    <Link
      href={item.url}
      className="hover:bg-muted rounded-md px-3 py-2 text-base font-semibold transition-colors"
      data-umami-event={`Navbar Link: ${item.title}`}
      onClick={onNavigate}
    >
      {item.title}
    </Link>
  )
})

// Mobile SubMenu Link Component
const MobileSubMenuLink = React.memo(function MobileSubMenuLink({
  item,
  onNavigate,
}: {
  item: SubNavigationItem
  onNavigate: () => void
}) {
  return (
    <Link
      className="hover:bg-muted hover:text-accent-foreground flex flex-col gap-1 rounded-md p-2 leading-none no-underline transition-colors outline-none select-none"
      href={item.url}
      aria-label={item.title}
      data-umami-event={`Submenu Link: ${item.title}`}
      onClick={onNavigate}
    >
      <div className="text-muted-foreground text-xs font-semibold tracking-[0.18em] uppercase">
        {item.label}
      </div>
      <div>
        <div className="text-foreground text-sm font-semibold">{item.title}</div>
      </div>
    </Link>
  )
})
