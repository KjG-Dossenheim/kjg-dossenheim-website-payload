import type { Access } from 'payload'

/**
 * Payload admin staff only (`users` collection).
 */
export const isStaff: Access = ({ req: { user } }) => !!user && user.collection === 'users'

/**
 * Allows writes only when authenticated with a `users` API key (used by the
 * `camp-planner` sync job). Interactive Payload Admin sessions stay read-only.
 */
export const isCampPlannerSync: Access = ({ req }) => {
  const user = req.user as { collection?: string } | null | undefined
  if (!user || user.collection !== 'users') return false
  const authHeader = req.headers?.get('authorization') ?? ''
  return authHeader.startsWith('users API-Key ')
}
