
import { GlobalConfig } from "payload";
import { isStaff } from '@/utilities/core/access'
import { CACHE_TAGS, revalidateGlobalHook } from '@/utilities/core/revalidate'

export const aktion72Stunden: GlobalConfig = {
  slug: "72stunden",
  access: {
    read: () => true,
    update: isStaff,
  },
  label: "72 Stunden",
  admin: {
    group: 'Aktionen',
  },
  fields: [
    {
      name: 'startDate',
      label: 'Startdatum',
      type: 'date', required: true
    },
    {
      name: 'endDate',
      label: 'Enddatum',
      type: 'date', required: true
    },
    {
      name: 'content',
      label: 'Inhalt',
      type: 'richText',
      required: true,
    },
  ],
  hooks: {
    afterChange: [revalidateGlobalHook([CACHE_TAGS.aktion72Stunden])],
  },
};