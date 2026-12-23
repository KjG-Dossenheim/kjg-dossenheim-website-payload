// React and Next.js
import React, { cache } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'

// Third-party libraries
import { Mail, Phone } from 'lucide-react'
import { RichText } from '@payloadcms/richtext-lexical/react'

import { unstable_cache } from 'next/cache'

// Payload CMS
import { getPayload } from 'payload'
import config from '@payload-config'
import { CACHE_TAGS } from '@/utilities/core/revalidate'

// UI Components
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { cn } from '@/lib/utils'

import TeamMemberAvatar from '@/app/(website)/team/_components/TeamMemberAvatar'
import { getPositionBadgeClass } from '@/app/(website)/team/_components/positionStyles'

const getTeamMemberCached = unstable_cache(
  async (id: string) => {
    const payload = await getPayload({ config })
    return await payload.findByID({
      collection: 'team',
      id,
    })
  },
  ['team-member'],
  { tags: [CACHE_TAGS.team, CACHE_TAGS.teambilder, CACHE_TAGS.media] },
)

// Shared function to fetch team member data to avoid code duplication
const getTeamMember = cache(async (id: string) => {
  if (!id) return null

  try {
    return await getTeamMemberCached(id)
  } catch (error) {
    console.error('Error fetching team member:', error)
    return null
  }
})

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const member = await getTeamMember(id)
  if (!member) {
    return {
      title: `Team Member Not Found | ${process.env.NEXT_PUBLIC_SITE_NAME}`,
      description: '',
    }
  }

  return {
    title: `${member.firstName} ${member.lastName} | ${process.env.NEXT_PUBLIC_SITE_NAME}`,
  }
}

// Dynamic route page that displays a single team member by ID
export default async function TeamMemberPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const member = await getTeamMember(id)

  if (!member) {
    return notFound()
  }

  return (
    <div className="container mx-auto px-4 py-10 lg:py-16">
      <div className="mx-auto max-w-3xl">
        <Card className="gap-0 overflow-hidden py-0">
          <div className="bg-primary relative h-28 overflow-hidden sm:h-32">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className="bg-secondary/40 absolute -top-16 -left-16 size-40 rounded-full blur-2xl" />
              <div className="bg-bdkj-yellow/30 absolute -right-12 -bottom-16 size-48 rounded-full blur-2xl" />
              <div className="border-bdkj-yellow/50 absolute top-4 right-[18%] hidden size-12 rotate-12 rounded-2xl border-4 sm:block" />
            </div>
          </div>

          <div className="px-6 pb-6">
            <div className="-mt-14 mb-4 w-fit sm:-mt-16">
              <TeamMemberAvatar
                firstName={member.firstName}
                lastName={member.lastName}
                profilePicture={member.profilePicture}
                className="border-background size-28 rounded-2xl border-4 shadow-lg sm:size-32"
              />
            </div>

            <div className="flex flex-col gap-3">
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                {member.firstName} {member.lastName}
              </h1>
              <div id="position" className="flex flex-wrap gap-2">
                {member.position.map((pos) => (
                  <Badge
                    key={pos}
                    variant="outline"
                    className={cn('uppercase', getPositionBadgeClass(pos))}
                  >
                    {pos}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {member.description && (
            <CardContent id="beschreibung" className="space-y-2 border-t px-6 py-6">
              <h2 className="text-lg font-semibold">Über mich</h2>
              <RichText data={member.description} />
            </CardContent>
          )}

          {(member.email || member.phone) && (
            <CardFooter className="flex flex-wrap gap-3 border-t px-6 py-6">
              {member.email && (
                <Link
                  href={`mailto:${member.email}`}
                  className={cn(
                    buttonVariants({ variant: 'outline' }),
                    'h-auto max-w-full gap-2 px-4 py-2 text-sm has-data-[icon=inline-start]:pl-4',
                  )}
                >
                  <Mail data-icon="inline-start" />
                  <span className="break-all">{member.email}</span>
                </Link>
              )}
              {member.phone && (
                <Link
                  href={`tel:${member.phone}`}
                  className={cn(
                    buttonVariants({ variant: 'outline' }),
                    'gap-2 px-4 text-sm has-data-[icon=inline-start]:pl-4',
                  )}
                >
                  <Phone data-icon="inline-start" />
                  <span>{member.phone}</span>
                </Link>
              )}
            </CardFooter>
          )}
        </Card>
      </div>
    </div>
  )
}

export async function generateStaticParams() {
  const payload = await getPayload({ config })
  const { docs: teamMembers } = await payload.find({
    collection: 'team',
    pagination: false,
    select: {},
  })

  return teamMembers.map((member) => ({
    id: member.id,
  }))
}
