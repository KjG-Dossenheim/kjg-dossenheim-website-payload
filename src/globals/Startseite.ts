import { isStaff } from '@/utilities/core/access'
import { CACHE_TAGS, revalidateGlobalHook } from '@/utilities/core/revalidate'

import { GlobalConfig } from "payload";

import {
  MetaDescriptionField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

export const Startseite: GlobalConfig = {
  slug: "startseite",
  access: {
    read: () => true,
    update: isStaff,
  },
  admin: {
    group: 'Einstellungen',
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Neuigkeiten',
          name: 'neuigkeiten',
          fields: [
            {
              name: 'title',
              label: 'Titel',
              type: 'text',
              required: true,
            },
            {
              name: 'link',
              label: 'Link',
              type: 'text',
              required: true,
            },
            {
              name: 'enabled',
              label: 'Aktiviert',
              type: 'checkbox',
            },
          ],
        },
        {
          label: 'Hero',
          name: 'hero',
          fields: [
            {
              name: 'headline',
              label: 'Überschrift',
              type: 'text',
              admin: {
                description:
                  'Hauptüberschrift auf der Startseite. Leer lassen für die Standardüberschrift.',
              },
            },
            {
              name: 'subline',
              label: 'Unterzeile',
              type: 'textarea',
              admin: {
                description:
                  'Text unter der Hauptüberschrift. Leer lassen für den Standardtext.',
              },
            },
          ],
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
            }),
            MetaDescriptionField({}),
            PreviewField({
              // if the `generateUrl` function is configured
              hasGenerateFn: true,
              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    }
  ],
  hooks: {
    afterChange: [revalidateGlobalHook([CACHE_TAGS.startseite])],
  },
};