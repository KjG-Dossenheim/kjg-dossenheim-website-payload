import { isStaff } from '@/utilities/core/access'
import { CACHE_TAGS, revalidateGlobalHook } from '@/utilities/core/revalidate'
import { GlobalConfig } from "payload";

export const Rechtliches: GlobalConfig = {
  slug: "rechtliches",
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
          label: 'Impressum',
          name: 'impressum',
          fields: [
            {
              name: 'text',
              label: '',
              type: 'richText',
              required: true,
            },
          ],
        },
        {
          label: 'Datenschutz',
          name: 'datenschutz',
          fields: [
            {
              type: 'tabs',
              tabs: [
                {
                  label: 'Allgemein',
                  name: 'allgemein',
                  fields: [
                    {
                      name: 'text',
                      label: '',
                      type: 'richText',
                      required: true,
                    },
                  ],
                },
                {
                  label: 'Sommerfreizeit',
                  name: 'sommerfreizeit',
                  fields: [
                    {
                      name: 'text',
                      label: '',
                      type: 'richText',
                      required: true,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'AGB',
          name: 'agb',
          fields: [
            {
              name: 'text',
              label: '',
              type: 'richText',
              required: true,
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidateGlobalHook([CACHE_TAGS.rechtliches])],
  },
}