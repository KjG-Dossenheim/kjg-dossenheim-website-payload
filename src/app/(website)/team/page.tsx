// React and Next.js
import React from 'react'
import type { Metadata } from 'next'

// Third-party libraries
import { Users } from 'lucide-react'

import { unstable_cache } from 'next/cache'

// Payload CMS
import { getPayload } from 'payload'
import config from '@payload-config'
import { CACHE_TAGS } from '@/utilities/core/revalidate'

// UI Components
import { Card, CardContent } from '@/components/ui/card'

// Team components
import TeamMemberCard from './_components/TeamMemberCard'

const getTeamMembersCached = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const response = await payload.find({
      collection: 'team',
      sort: 'firstName',
      pagination: false,
      depth: 1,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        position: true,
        profilePicture: true,
      },
    })

    return response.docs
  },
  ['team-members'],
  { tags: [CACHE_TAGS.team, CACHE_TAGS.teambilder, CACHE_TAGS.media] },
)

// Move data fetching to a separate function for better error handling
async function getTeamMembers() {
  try {
    return await getTeamMembersCached()
  } catch (error) {
    console.error('Failed to fetch team members:', error)
    return []
  }
}

export function generateMetadata(): Metadata {
  return {
    title: `Team | ${process.env.NEXT_PUBLIC_SITE_NAME}`,
    description: `Hier findest du alle Mitglieder der ${process.env.NEXT_PUBLIC_SITE_NAME}`,
  }
}

export default async function TeamPage() {
  const teamMembers = await getTeamMembers()

  return (
    <>
      <section className="bg-primary text-primary-foreground relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="bg-secondary/40 absolute -top-24 -left-24 size-64 rounded-full blur-3xl" />
          <div className="bg-bdkj-yellow/30 absolute -right-16 -bottom-24 size-72 rounded-full blur-3xl" />
          <div className="border-bdkj-yellow/50 absolute top-[20%] right-[12%] hidden size-20 rotate-12 rounded-3xl border-4 md:block" />
          <div className="border-secondary/50 absolute bottom-[20%] left-[10%] hidden size-14 -rotate-12 rounded-full border-4 md:block" />
        </div>

        <div className="relative container mx-auto px-4 py-16 text-center lg:py-24">
          <h1 className="mx-auto max-w-3xl text-4xl leading-tight font-extrabold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Unser Team
          </h1>

          <p className="text-primary-foreground/90 mx-auto mt-5 max-w-2xl text-lg text-pretty sm:text-xl">
            Hier findest du alle Mitglieder der {process.env.NEXT_PUBLIC_SITE_NAME}
          </p>
        </div>
      </section>

      <section className="bg-muted/30 py-16 lg:py-24">
        <div className="container mx-auto px-4">
          {teamMembers.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {teamMembers.map((member) => (
                <TeamMemberCard key={member.id} member={member} />
              ))}
            </div>
          ) : (
            <Card className="border-muted-foreground/25 mx-auto max-w-xl border-2 border-dashed bg-transparent shadow-none ring-0">
              <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
                <Users className="text-muted-foreground size-8" />
                <p className="text-muted-foreground">Keine Teammitglieder gefunden.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </section>
    </>
  )
}
