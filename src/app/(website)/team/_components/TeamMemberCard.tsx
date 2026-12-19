import React from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { Team } from '@/payload-types'

import TeamMemberAvatar from './TeamMemberAvatar'
import { getPositionBadgeClass } from './positionStyles'

interface TeamMemberCardProps {
  member: Team
}

export default function TeamMemberCard({ member }: TeamMemberCardProps) {
  return (
    <Card className="group flex h-full flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <CardHeader className="gap-4">
        <div className="aspect-square w-full overflow-hidden rounded-2xl">
          <TeamMemberAvatar
            firstName={member.firstName}
            lastName={member.lastName}
            profilePicture={member.profilePicture}
          />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <CardTitle className="text-lg">
          {member.firstName} {member.lastName}
        </CardTitle>
        <div className="flex flex-wrap gap-2">
          {member.position.map((position) => (
            <Badge
              key={position}
              variant="outline"
              className={cn('uppercase', getPositionBadgeClass(position))}
            >
              {position}
            </Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter className="mt-auto">
        <Link
          href={`/team/${member.id}`}
          className={cn(buttonVariants({ variant: 'link' }), 'gap-2')}
          data-umami-event="Team Member More Info Click"
          data-umami-event-member={`${member.firstName} ${member.lastName}`}
        >
          Mehr erfahren
          <ArrowRight data-icon="inline-end" />
        </Link>
      </CardFooter>
    </Card>
  )
}
