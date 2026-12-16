import type { CollectionConfig } from 'payload'

export const TannenbaumMeldung: CollectionConfig = {
  slug: 'tannenbaumMeldung',
  labels: {
    singular: 'Baum-Meldung',
    plural: 'Baum-Meldungen',
  },
  admin: {
    group: 'Aktionen',
    defaultColumns: ['email', 'standort', 'status', 'createdAt'],
    useAsTitle: 'email',
  },
  access: {
    // payload-doctor-disable-next-line open-access-function — public missed-tree report form; captcha-validated in server action
    create: () => true,
    read: ({ req: { user } }) => !!user,
    update: ({ req: { user } }) => !!user,
    delete: ({ req: { user } }) => !!user,
  },
  fields: [
    {
      name: 'email',
      label: 'E-Mail',
      type: 'email',
      required: true,
    },
    {
      name: 'standort',
      label: 'Standort des Baums',
      type: 'point',
      required: true,
      admin: {
        description: 'Koordinaten des Standorts, an dem der Baum nicht abgeholt wurde',
      },
    },
    {
      name: 'message',
      label: 'Nachricht',
      type: 'textarea',
      required: false,
      admin: {
        description: 'Optionale zusätzliche Informationen',
      },
    },
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { label: 'Neu', value: 'new' },
        { label: 'In Bearbeitung', value: 'in_review' },
        { label: 'Erledigt', value: 'completed' },
      ],
      defaultValue: 'new',
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
  ],
}
