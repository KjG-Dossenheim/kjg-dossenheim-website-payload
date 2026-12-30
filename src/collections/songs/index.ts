import type { CollectionConfig } from 'payload'
import { slugField } from 'payload'
import { isStaff } from '@/utilities/core/access'
import { CACHE_TAGS, revalidateCollectionHooks } from '@/utilities/core/revalidate'

export const Songs: CollectionConfig = {
  slug: 'songs',
  labels: {
    singular: 'Lied',
    plural: 'Lieder',
  },
  access: {
    read: () => true,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },

  admin: {
    defaultColumns: ['title', 'year', 'artist', 'theme'],
    useAsTitle: 'title',
    group: 'Medien',
  },
  fields: [
    {
      name: 'title',
      label: 'Titel',
      type: 'text',
      required: true,
    },
    slugField({ fieldToUse: 'title' }),
    {
      name: 'theme',
      label: 'Thema',
      type: 'select',
      options: [
        { label: 'Martinsumzug', value: 'martinsumzug' },
        { label: 'Allgemein', value: 'allgemein' },
      ],
      admin: {
        description: 'Z.B. Martinsumzug',
        position: 'sidebar'
      },
    },
    {
      name: 'artist',
      label: 'Künstler',
      type: 'text',
      admin: {
        description: 'Interpret oder Band',
        position: 'sidebar'
      },
    },
    {
      name: 'year',
      label: 'Jahr',
      type: 'number',
      admin: {
        description: 'Erscheinungsjahr',
        position: 'sidebar'
      },
    },
    {
      name: 'copyright',
      label: 'Copyright',
      type: 'text',
      admin: {
        description: 'Copyright-Informationen',
        position: 'sidebar'
      },
    },
    {
      name: 'lyrics',
      label: 'Text',
      type: 'richText',
      required: true,
    },
  ],
  hooks: revalidateCollectionHooks([CACHE_TAGS.martinsumzug]),
}
