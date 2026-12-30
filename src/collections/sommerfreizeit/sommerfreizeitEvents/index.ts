import type { CollectionConfig } from 'payload'
import { isCampPlannerSync, isStaff } from '@/utilities/core/access'
import { CACHE_TAGS, revalidateCollectionHooks } from '@/utilities/core/revalidate'

export const sommerfreizeitEvents: CollectionConfig = {
  slug: 'sommerfreizeitEvents',
  admin: {
    group: 'Sommerfreizeit',
    useAsTitle: 'name',
    defaultColumns: ['name', 'startDate', 'endDate'],
    description:
      'Synchronisierte Felder werden vom Freizeitplaner (camp-planner) verwaltet und sind schreibgeschützt. Bilder bleiben hier bearbeitbar.',
  },
  labels: {
    singular: 'Freizeit',
    plural: 'Freizeiten',
  },
  access: {
    read: isStaff,
    create: isStaff,
    update: isStaff,
    delete: isCampPlannerSync,
  },
  fields: [
    {
      name: "name",
      label: "Name",
      type: "text",
      required: true,
      access: { update: ({ req }) => Boolean(isCampPlannerSync({ req })) },
    },
    {
      name: "description",
      label: "Beschreibung",
      type: "textarea",
      access: { update: ({ req }) => Boolean(isCampPlannerSync({ req })) },
    },
    {
      name: "startDate",
      label: "Startdatum",
      type: "date",
      required: true,
      access: { update: ({ req }) => Boolean(isCampPlannerSync({ req })) },
      admin: {
        position: "sidebar",
        date: {
          pickerAppearance: 'dayAndTime',
          displayFormat: 'dd.MM.yyyy HH:mm',
        },
      },
    },
    {
      name: "endDate",
      label: "Enddatum",
      type: "date",
      required: true,
      access: { update: ({ req }) => Boolean(isCampPlannerSync({ req })) },
      admin: {
        position: "sidebar",
        date: {
          pickerAppearance: 'dayAndTime',
          displayFormat: 'dd.MM.yyyy HH:mm',
        },
      },
    },
    {
      name: 'signupStartDate',
      label: 'Anmeldestart',
      type: 'date',
      required: true,
      access: { update: ({ req }) => Boolean(isCampPlannerSync({ req })) },
      admin: {
        position: "sidebar",
        date: {
          pickerAppearance: 'dayAndTime',
          displayFormat: 'dd.MM.yyyy HH:mm',
        },
      },
    },
    {
      name: 'signupEndDate',
      label: 'Anmeldeschluss',
      type: 'date',
      required: true,
      access: { update: ({ req }) => Boolean(isCampPlannerSync({ req })) },
      admin: {
        position: "sidebar",
        date: {
          pickerAppearance: 'dayAndTime',
          displayFormat: 'dd.MM.yyyy HH:mm',
        },
      },
    },
    {
      name: 'motto',
      label: 'Motto',
      type: 'text',
      access: { update: ({ req }) => Boolean(isCampPlannerSync({ req })) },
    },
    {
      name: 'backgroundImage',
      label: 'Hintergrundbild',
      type: 'upload',
      relationTo: 'media',
      required: true,
    },
    {
      name: 'team',
      label: 'Team',
      type: 'relationship',
      relationTo: 'team',
      hasMany: true,
      minRows: 2,
      required: true,
      index: true,
      access: { update: ({ req }) => Boolean(isCampPlannerSync({ req })) },
      admin: {
        allowCreate: false,
        allowEdit: false,
        position: "sidebar",
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          name: 'unterkunft',
          label: 'Unterkunft',
          fields: [
            {
              name: 'name',
              label: 'Name',
              type: 'text',
              required: true,
              access: { update: ({ req }) => Boolean(isCampPlannerSync({ req })) },
            },
            {
              name: 'beschreibung',
              label: 'Beschreibung',
              type: 'textarea',
              required: true,
              access: { update: ({ req }) => Boolean(isCampPlannerSync({ req })) },
            },
            {
              name: 'website',
              label: 'Webseite',
              type: 'text',
              required: true,
              access: { update: ({ req }) => Boolean(isCampPlannerSync({ req })) },
            },
            {
              name: "bild",
              label: "Bild",
              type: "upload",
              relationTo: "media",
              required: true,
            },
            {
              name: 'location',
              type: 'point',
              label: 'Koordinaten',
              access: { update: ({ req }) => Boolean(isCampPlannerSync({ req })) },
            },
          ],
        },
        {
          name: 'preise',
          label: 'Preise',
          fields: [
            {
              name: "priceTiers",
              label: "Preisstaffelung",
              type: "array",
              required: true,
              access: { update: ({ req }) => Boolean(isCampPlannerSync({ req })) },
              admin: {
                components: {
                  RowLabel: "@/components/admin/rowLabel/ArrayRowLabelName.tsx",
                },
              },
              fields: [
                {
                  name: "name",
                  label: "Name",
                  type: "text",
                  required: true,
                },
                {
                  name: "beschreibung",
                  label: "Beschreibung",
                  type: "text",
                  required: true,
                },
                {
                  name: "price",
                  label: "Preis",
                  type: "number",
                  required: true,
                },
                {
                  name: "default",
                  label: "Standard Preisstufe",
                  type: "checkbox",
                  admin: {
                    description: "Es kann nur eine Preisstufe als Standard festgelegt werden.",
                  },
                },
                {
                  name: "eigenschaften",
                  label: "Eigenschaften",
                  type: "array",
                  required: true,
                  admin: {
                    components: {
                      RowLabel: "@/components/admin/rowLabel/ArrayRowLabelName.tsx",
                    },
                  },
                  fields: [
                    {
                      name: "name",
                      label: "Name",
                      type: "text",
                      required: true,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }
  ],
  hooks: revalidateCollectionHooks([CACHE_TAGS.sommerfreizeit]),
}