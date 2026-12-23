import type { CollectionConfig } from 'payload'
import { betterAuthStrategy } from '@delmaredigital/payload-better-auth'
import { isStaff } from '@/utilities/core/access'

export const sommerfreizeitUser: CollectionConfig = {
  slug: 'sommerfreizeitUsers',
  auth: {
    disableLocalStrategy: true,
    strategies: [
      betterAuthStrategy({
        usersCollection: 'sommerfreizeitUsers',
        idType: 'text',
      }),
    ],
  },
  access: {
    create: () => true,
    read: ({ req: { user } }) => {
      if (!user) return false
      if (user.collection === 'users') return true
      if (user.collection === 'sommerfreizeitUsers') return { id: { equals: user.id } }
      return false
    },
    update: ({ req: { user } }) => {
      if (!user) return false
      if (user.collection === 'users') return true
      if (user.collection === 'sommerfreizeitUsers') return { id: { equals: user.id } }
      return false
    },
    delete: isStaff,
  },
  admin: {
    useAsTitle: 'email',
    group: 'Sommerfreizeit',
    hidden: () => process.env.NODE_ENV === 'production', // hide from sidebar in production, since this is a sub-collection of sommerfreizeitEvents
    components: {
      views: {
        list: {
          actions: ['@/collections/sommerfreizeit/sommerfreizeitUser/actions/ImportPretixCustomers'],
        },
      },
    },
  },
  labels: {
    singular: 'Konto',
    plural: 'Konten',
  },
  fields: [
    {
      name: 'firstName',
      label: 'Vorname',
      type: 'text',
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'lastName',
      label: 'Nachname',
      type: 'text',
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'email',
      label: 'E-Mail',
      type: 'email',
      required: true,
      unique: true,
      index: true,
      access: {
        update: ({ req: { user } }) => user?.collection === 'users',
      },
    },
    {
      name: 'name',
      label: 'Anzeigename',
      type: 'text',
      required: true,
      admin: {
        hidden: false,
      },
    },
    {
      name: 'emailVerified',
      label: 'E-Mail bestätigt',
      type: 'checkbox',
      admin: {
        hidden: true,
      },
    },
    {
      name: 'image',
      label: 'Profilbild URL',
      type: 'text',
      admin: {
        hidden: true,
      },
    },
    {
      name: 'phone',
      label: 'Telefonnummer',
      type: 'text',
    },
    {
      name: 'address',
      label: 'Adresse',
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
      required: false,
    },
    {
      name: 'street',
      label: 'Straße',
      type: 'text',
      admin: {
        description: 'Straße inkl. Hausnummer, wie sie in Pretix hinterlegt ist',
      },
    },
    {
      name: 'houseNumber',
      label: 'Hausnummer',
      type: 'text',
      admin: {
        description: 'Aus der Straße abgeleitete Hausnummer',
      },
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
      name: 'pretix_Identifier',
      label: 'Pretix Identifier',
      type: 'text',
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'children',
      label: 'Kinder',
      type: 'join',
      collection: 'sommerfreizeitChild',
      on: 'parent',
      admin: {
        allowCreate: false,
      },
    },
  ],
}
