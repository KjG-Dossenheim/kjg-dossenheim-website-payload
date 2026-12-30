import type { CollectionConfig } from 'payload'
import { isStaff } from '@/utilities/core/access'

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
    create: isStaff,
    read: isStaff,
    update: isStaff,
    delete: isStaff,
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
