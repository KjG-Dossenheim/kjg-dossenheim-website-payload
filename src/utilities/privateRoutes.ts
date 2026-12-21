export const PRIVATE_ROUTE_PREFIXES = [
  '/sommerfreizeit/account',
  '/sommerfreizeit/login',
  '/sommerfreizeit/logout',
  '/sommerfreizeit/anmelden/check',
  '/knallbonbon/bestatigen',
] as const

export function isPrivateRoute(pathname: string): boolean {
  return PRIVATE_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
}
