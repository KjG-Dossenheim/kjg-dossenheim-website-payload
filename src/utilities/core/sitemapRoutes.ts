import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

import { isPrivateRoute } from '@/utilities/core/privateRoutes'

const WEBSITE_APP_DIR = path.join('src', 'app', '(website)')
const ROUTE_MANIFEST_PATH = path.join('.next', 'app-path-routes-manifest.json')
const PAGE_FILE_PATTERN = /^page\.(tsx|ts|jsx|js)$/

const isDynamicRoute = (routePath: string) => routePath.includes('[')

/**
 * Lists public static routes (e.g. `/about`) under `src/app/(website)`.
 *
 * Production reads Next's build output (`.next/app-path-routes-manifest.json`)
 * because source files are not available at runtime. `next dev` does not write
 * that manifest, so development scans the app directory instead.
 */
export async function getStaticRoutePaths(): Promise<string[]> {
  try {
    const routes =
      process.env.NODE_ENV === 'development'
        ? await scanRoutePathsFromSource()
        : await readRoutePathsFromManifest()

    return [
      ...new Set(
        routes.filter((routePath) => !isDynamicRoute(routePath) && !isPrivateRoute(routePath)),
      ),
    ].sort()
  } catch (error) {
    console.error('[sitemap] Failed to discover static routes:', error)
    return []
  }
}

async function readRoutePathsFromManifest(): Promise<string[]> {
  const manifestPath = path.join(process.cwd(), ROUTE_MANIFEST_PATH)
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as Record<string, unknown>

  return Object.entries(manifest).flatMap(([key, value]) =>
    key.startsWith('/(website)/') && key.endsWith('/page') && typeof value === 'string'
      ? [value]
      : [],
  )
}

async function scanRoutePathsFromSource(): Promise<string[]> {
  return collectPageRoutes(path.join(process.cwd(), WEBSITE_APP_DIR), [])
}

async function collectPageRoutes(dir: string, segments: string[]): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })
  const nested = await Promise.all(
    entries.map(async (entry) => {
      if (entry.isDirectory()) {
        if (entry.name.startsWith('_') || isDynamicRoute(entry.name)) return []
        const isRouteGroup = entry.name.startsWith('(') && entry.name.endsWith(')')
        return collectPageRoutes(
          path.join(dir, entry.name),
          isRouteGroup ? segments : [...segments, entry.name],
        )
      }

      if (entry.isFile() && PAGE_FILE_PATTERN.test(entry.name)) {
        return [segments.length > 0 ? `/${segments.join('/')}` : '/']
      }

      return []
    }),
  )

  return nested.flat()
}
