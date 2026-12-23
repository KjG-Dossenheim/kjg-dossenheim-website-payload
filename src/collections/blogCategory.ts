import type { CollectionConfig } from 'payload'
import { isStaff } from '@/utilities/core/access'
import { CACHE_TAGS, revalidateCollectionHooks } from '@/utilities/core/revalidate'

export const blogCategory: CollectionConfig = {
  slug: 'blogCategory',
  admin: {
    useAsTitle: 'title',
    group: 'Blog',
  },
  labels: {
    singular: 'Kategorie',
    plural: 'Kategorien',
  },
  access: {
    read: () => true,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'relatedPosts',
      type: 'join',
      collection: 'blogPosts',
      on: 'category',
      admin: {
        allowCreate: false
      }
    },
  ],
  hooks: revalidateCollectionHooks([CACHE_TAGS.blog]),
}