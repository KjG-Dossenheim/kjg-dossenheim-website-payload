import { unstable_cache } from 'next/cache'

import { getPayload } from 'payload'
import config from '@payload-config'
import { CACHE_TAGS } from '@/utilities/core/revalidate'

/** Shared loader for the legal pages (Impressum, AGB, Datenschutz). */
export const getRechtliches = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    return payload.findGlobal({
      slug: 'rechtliches',
    })
  },
  ['rechtliches'],
  { tags: [CACHE_TAGS.rechtliches, CACHE_TAGS.media] },
)
