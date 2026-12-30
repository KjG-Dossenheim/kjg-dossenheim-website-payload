import type { CollectionConfig } from 'payload'
import { isStaff } from '@/utilities/core/access'
import { CACHE_TAGS, revalidateCollectionHooks } from '@/utilities/core/revalidate'

export const Team: CollectionConfig = {
  slug: 'team',
  labels: {
    singular: 'Mitglied',
    plural: 'Mitglieder',
  },
  access: {
    read: isStaff,
    create: isStaff,
    update: isStaff,
    delete: isStaff,
  },
  defaultSort: 'firstName',
  admin: {
    useAsTitle: 'firstName',
    defaultColumns: ['firstName', 'lastName', 'position', 'email'],
    listSearchableFields: ['firstName', 'lastName'],
    pagination: {
      defaultLimit: 25,
    },
    group: 'Team',
  },
  fields: [
    {
      name: 'firstName',
      label: 'Vorname',
      type: 'text',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
      },
      hooks: {
        beforeValidate: [
          ({ value }) => {
            // Trim whitespace
            return value.trim()
          },
        ],
      },
    },
    {
      name: 'lastName',
      label: 'Nachname',
      type: 'text',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
      },
      hooks: {
        beforeValidate: [
          ({ value }) => {
            // Trim whitespace
            return value.trim()
          },
        ],
      },
    },
    {
      name: 'dateOfBirth',
      label: 'Geburtsdatum',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'gender',
      label: 'Geschlecht',
      type: 'select',
      required: true,
      admin: {
        position: 'sidebar',
      },
      options: [
        {
          label: 'Männlich',
          value: 'male',
        },
        {
          label: 'Weiblich',
          value: 'female',
        },
      ],
    },
    {
      name: 'description',
      label: 'Beschreibung',
      type: 'richText',
    },
    {
      name: 'profilePicture',
      label: 'Profilbild',
      type: 'upload',
      relationTo: 'teambilder',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'email',
      label: 'E-Mail',
      type: 'email',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'phone',
      label: 'Telefonnummer',
      type: 'text',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'position',
      label: 'Position',
      type: 'select',
      hasMany: true,
      required: true,
      admin: {
        isClearable: true,
        isSortable: true,
        position: 'sidebar',
      },
      options: [
        {
          label: 'Vorstand',
          value: 'vorstand',
        },
        {
          label: 'Teamer',
          value: 'teamer',
        },
        {
          label: 'Helfer',
          value: 'helfer',
        },
        {
          label: 'Ehemalige',
          value: 'ehemalige',
        },
      ],
    },
    {
      name: 'street',
      label: 'Straße',
      type: 'text',
    },
    {
      name: 'houseNumber',
      label: 'Hausnummer',
      type: 'text',
    },
    {
      name: 'postalCode',
      label: 'Postleitzahl',
      type: 'text',
    },
    {
      name: 'city',
      label: 'Ort',
      type: 'text',
    },
    {
      name: 'country',
      label: 'Land',
      type: 'text',
      admin: {
        description: 'Ländercode, z. B. "de"',
      },
    },
    {
      name: 'juleica',
      label: 'Juleica',
      type: 'text',
      admin: {
        description: 'Juleica-Nummer des Team-Mitglieds',
      },
    },
  ],
  hooks: revalidateCollectionHooks([CACHE_TAGS.team]),
}
