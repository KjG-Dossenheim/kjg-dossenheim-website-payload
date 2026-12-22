import { isStaff } from '@/utilities/access'
import { CACHE_TAGS, revalidateGlobalHook } from '@/utilities/revalidate'
import { GlobalConfig } from "payload";

export const Knallbonbon: GlobalConfig = {
  slug: "knallbonbon",
  access: {
    read: () => true,
    update: isStaff,
  },
  label: "Informationen",
  admin: {
    group: 'Knallbonbon',
  },
  fields: [
    {
      label: 'Titel',
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      label: 'Beschreibung',
      name: 'description',
      type: 'textarea',
      required: true,
      admin: {
        description: 'Kurze Beschreibung, die auf der Website angezeigt wird.',
        rows: 3,
      },
    },
    {
      label: 'Team',
      name: 'team',
      type: 'relationship',
      relationTo: 'team',
      hasMany: true,
      required: true,
      admin: {
        description: 'Wähle die Teammitglieder aus, die für Knallbonbon verantwortlich sind.',
      },
    },
  ],
  hooks: {
    afterChange: [revalidateGlobalHook([CACHE_TAGS.knallbonbon])],
  },
};