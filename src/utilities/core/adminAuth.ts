import { getPayload } from 'payload'
import { headers as getHeaders } from 'next/headers.js'
import config from '@payload-config'

/**
 * Resolves the Payload admin session for a server action.
 *
 * Returns null unless the caller is a logged-in admin from the `users`
 * collection (self-registered `sommerfreizeitUsers` parent sessions are
 * rejected).
 */
export async function getAdminContext() {
  const payload = await getPayload({ config })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })

  if (!user || user.collection !== 'users') {
    return null
  }

  return { payload, user }
}
