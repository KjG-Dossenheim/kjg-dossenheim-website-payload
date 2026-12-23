import { isStaff } from '@/utilities/core/access'
import { CACHE_TAGS, revalidateGlobalHook } from '@/utilities/core/revalidate'

import { GlobalConfig } from "payload";

export const About: GlobalConfig = {
  slug: "about",
  access: {
    read: () => true,
    update: isStaff,
  },
  label: "Über uns",
  admin: {
    group: 'Einstellungen',
  },
  fields: [
    {
      name: 'content',
      label: 'Text',
      type: 'richText',
      required: true,
    },
  ],
  hooks: {
    afterChange: [revalidateGlobalHook([CACHE_TAGS.about])],
  },
};