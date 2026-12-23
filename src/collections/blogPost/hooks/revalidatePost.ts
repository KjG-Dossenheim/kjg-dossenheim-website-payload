import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { CACHE_TAGS, revalidateCacheTags } from '@/utilities/core/revalidate'
import type { BlogPost } from '@/payload-types'

export const revalidatePost: CollectionAfterChangeHook<BlogPost> = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    const isPublished = doc._status === 'published'
    const wasPublished = previousDoc?._status === 'published'

    if (isPublished || wasPublished) {
      payload.logger.info(`Revalidating cache tag: ${CACHE_TAGS.blog}`)
      revalidateCacheTags([CACHE_TAGS.blog])
    }
  }
  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<BlogPost> = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) {
    revalidateCacheTags([CACHE_TAGS.blog])
  }

  return doc
}