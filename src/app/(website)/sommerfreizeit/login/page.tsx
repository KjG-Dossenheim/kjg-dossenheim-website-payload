import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@payload-config'
import { headers as getHeaders } from 'next/headers.js'
import { getSommerfreizeitSessionUser } from '@/lib/auth/server'
import { getServerSideURL } from '@/utilities/getURL'

import { LoginForm } from './LoginForm'

type LoginPageProps = {
  searchParams?: Promise<{
    returnTo?: string | string[]
  }>
}

const defaultReturnTo = '/sommerfreizeit/account'

const sanitizeReturnTo = (returnTo?: string) => {
  if (!returnTo) return defaultReturnTo
  if (!returnTo.startsWith('/') || returnTo.startsWith('//')) return defaultReturnTo
  // Reject backslashes and control chars which browsers can normalize into external URLs.
  if (/[\\\x00-\x1f\x7f]/.test(returnTo)) return defaultReturnTo

  try {
    const base = getServerSideURL()
    const url = new URL(returnTo, base)
    const baseUrl = new URL(base)
    if (url.origin !== baseUrl.origin) return defaultReturnTo
    if (url.pathname.startsWith('/sommerfreizeit/login')) return defaultReturnTo
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return defaultReturnTo
  }
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const resolvedSearchParams = await searchParams
  const returnToParam = Array.isArray(resolvedSearchParams?.returnTo)
    ? resolvedSearchParams?.returnTo[0]
    : resolvedSearchParams?.returnTo
  const sanitizedReturnTo = sanitizeReturnTo(returnToParam)

  const headers = await getHeaders()
  const payload = await getPayload({ config })
  const user = await getSommerfreizeitSessionUser(payload, headers)

  if (user) {
    redirect(sanitizedReturnTo)
  }

  return <LoginForm returnTo={sanitizedReturnTo} />
}
