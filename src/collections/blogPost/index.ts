import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'
import { isStaff } from '@/utilities/core/access'
import { getClientSideURL } from '@/utilities/core/getURL'
import { revalidateDelete, revalidatePost } from './hooks/revalidatePost'

export const blogPosts: CollectionConfig = {
  slug: 'blogPosts',
  trash: true,
  access: {
    read: ({ req: { user } }) => {
      // Staff users can retrieve all documents (including drafts).
      if (user && user.collection === 'users') return true

      // Everyone else only sees published posts.
      return {
        _status: {
          equals: 'published',
        },
      }
    },
    create: isStaff,
    update: isStaff,
    delete: isStaff,
    readVersions: isStaff,
  },
  hooks: {
    afterChange: [revalidatePost],
    afterDelete: [revalidateDelete],
    beforeChange: [({ req, data, operation }) => {
      if (operation === 'create' && req.user) data.author = req.user.id
      return data
    }]
  },
  versions: {
    drafts: {
      autosave: {
        showSaveDraftButton: true,
      },
      schedulePublish: true,
    },
  },
  labels: {
    singular: 'Beitrag',
    plural: 'Beiträge',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'author', 'createdAt', 'updatedAt', 'category'],
    group: 'Blog',
    // Live Preview
    livePreview: {
      url: ({ data }) => {
        return data?.slug ? `${getClientSideURL()}/blog/${data.slug}` : ''
      },
    },

    // Preview URL
    preview: (data) => {
      if (data?.slug) {
        return `${getClientSideURL()}/blog/${data.slug}`
      }
      return null
    }
  },
  fields: [
    {
      name: 'title',
      label: 'Titel',
      type: 'text',
      required: true,
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
    },
    {
      name: 'publishedAt',
      label: 'Veröffentlicht am',
      type: 'date',
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
          displayFormat: 'dd.MM.yyyy HH:mm',
        },
        position: 'sidebar',
      },
      hooks: {
        beforeChange: [
          ({ siblingData, value }) => {
            if (siblingData._status === 'published' && !value) {
              return new Date()
            }
            return value
          },
        ],
      },
    },
    {
      name: 'author',
      label: 'Autor',
      type: 'relationship',
      required: true,
      relationTo: 'users',
      admin: {
        position: 'sidebar',
      },
    },
    slugField({ fieldToUse: 'title' }),
    {
      name: 'category',
      label: 'Kategorie',
      type: 'relationship',
      relationTo: 'blogCategory',
      hasMany: true,
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
  ],
}