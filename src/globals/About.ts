import { isStaff } from '@/utilities/access'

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
};