import type { CollectionConfig } from 'payload'
import { isStaff } from '@/utilities/core/access'

export const sommerfreizeitFeedback: CollectionConfig = {
  slug: 'sommerfreizeitFeedback',
  labels: {
    singular: 'Feedback',
    plural: 'Feedback',
  },
  admin: {
    group: 'Sommerfreizeit',
  },
  access: {
    create: isStaff,
    read: isStaff,
    update: () => false,
    delete: isStaff,
  },
  fields: [
    {
      name: 'age',
      label: 'Alter',
      type: 'number',
      required: true,
    },
    {
      name: 'rating',
      label: 'Bewertung',
      type: 'number',
      required: true,
      min: 1,
      max: 5,
    },
    {
      name: 'comments',
      label: 'Kommentare',
      type: 'textarea',
      required: false,
    },
  ],
}