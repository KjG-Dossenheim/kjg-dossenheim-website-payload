import { revalidateTag } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'

/**
 * Cache tags shared between `unstable_cache` data loaders and Payload hooks.
 *
 * Static pages inherit the tags of every cached loader rendered on them, so
 * invalidating a tag revalidates the pages that depend on that data without
 * listing route paths in hooks.
 */
export const CACHE_TAGS = {
  sommerfreizeit: 'sommerfreizeit',
  team: 'team',
  teambilder: 'teambilder',
  media: 'media',
  header: 'header',
  footer: 'footer',
  startseite: 'startseite',
  jahresplan: 'jahresplan',
  about: 'about',
  rechtliches: 'rechtliches',
  adventsmarkt: 'adventsmarkt',
  tannenbaumaktion: 'tannenbaumaktion',
  aktion72Stunden: '72stunden',
  knallbonbon: 'knallbonbon',
  knallbonbonEvents: 'knallbonbon-events',
  blog: 'blog',
  martinsumzug: 'martinsumzug',
} as const

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS]

export function revalidateCacheTags(tags: readonly CacheTag[]) {
  for (const tag of tags) {
    try {
      // `{ expire: 0 }` makes the next request block until the cached data is
      // refreshed instead of serving stale data while revalidating in the background.
      revalidateTag(tag, { expire: 0 })
    } catch (error) {
      console.error(`Failed to revalidate tag ${tag}:`, error)
    }
  }
}

/** Creates an `afterChange` hook for globals that invalidates the given cache tags. */
export function revalidateGlobalHook(tags: readonly CacheTag[]): GlobalAfterChangeHook {
  return ({ req: { context } }) => {
    if (context.disableRevalidate) return
    revalidateCacheTags(tags)
  }
}

/** Creates `afterChange` and `afterDelete` hooks for collections. */
export function revalidateCollectionHooks(tags: readonly CacheTag[]): {
  afterChange: CollectionAfterChangeHook[]
  afterDelete: CollectionAfterDeleteHook[]
} {
  const afterChange: CollectionAfterChangeHook = ({ req: { context } }) => {
    if (context.disableRevalidate) return
    revalidateCacheTags(tags)
  }

  const afterDelete: CollectionAfterDeleteHook = ({ req: { context } }) => {
    if (context.disableRevalidate) return
    revalidateCacheTags(tags)
  }

  return { afterChange: [afterChange], afterDelete: [afterDelete] }
}
