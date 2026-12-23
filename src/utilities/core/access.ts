import type { Access } from 'payload'

/**
 * Payload admin staff only (`users` collection). Self-registered
 * `sommerfreizeitUsers` parent accounts authenticate as well, but are not
 * staff and must not pass staff-only access checks.
 */
export const isStaff: Access = ({ req: { user } }) => !!user && user.collection === 'users'
