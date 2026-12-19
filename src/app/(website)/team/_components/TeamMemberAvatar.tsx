import React from 'react'

import { createAvatar } from '@dicebear/core'
import { bigEarsNeutral } from '@dicebear/collection'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'
import type { Team } from '@/payload-types'

interface TeamMemberAvatarProps {
  firstName: string
  lastName: string
  profilePicture?: Team['profilePicture']
  className?: string
}

export default function TeamMemberAvatar({
  firstName,
  lastName,
  profilePicture,
  className,
}: TeamMemberAvatarProps) {
  const profilePictureUrl =
    typeof profilePicture === 'object' && profilePicture !== null
      ? (profilePicture as { url?: string | null }).url
      : null

  const imageSrc =
    profilePictureUrl ||
    createAvatar(bigEarsNeutral, {
      seed: `${firstName} ${lastName}`,
      backgroundColor: ['transparent'],
      scale: 75,
      randomizeIds: true,
    }).toDataUri()

  return (
    <Avatar
      className={cn(
        'bg-primary size-full overflow-hidden rounded-2xl after:rounded-2xl',
        className,
      )}
    >
      <AvatarImage
        src={imageSrc}
        alt={`${firstName} ${lastName}`}
        className="rounded-2xl object-cover"
      />
      <AvatarFallback className="rounded-2xl text-lg">
        {firstName.charAt(0)}
        {lastName.charAt(0)}
      </AvatarFallback>
    </Avatar>
  )
}
