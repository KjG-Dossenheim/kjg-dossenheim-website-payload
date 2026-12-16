import type { CollectionConfig } from 'payload'
import { isStaff } from '@/utilities/access'

export const TeamBilder: CollectionConfig = {
  slug: 'teambilder',
  labels: {
    singular: 'Bild',
    plural: 'Bilder',
  },
  admin: {
    group: 'Team',
  },
  access: {
    read: () => true,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  upload: true,
}
