import canUseDOM from './canUseDOM'

const DEFAULT_SERVER_URL = 'http://localhost:3000'

/**
 * Normalize a configured site URL to a single origin.
 *
 * Coolify sets `COOLIFY_URL` / `COOLIFY_FQDN` to a comma-separated list when
 * multiple domains are attached to an application. Taking the first entry and
 * stripping trailing slashes keeps downstream URLs (metadata, emails, sitemap,
 * CORS, auth) valid.
 */
const normalizeSiteUrl = (value?: string | null): string | null => {
    if (!value) return null

    const first = value
        .split(/[,\s]+/)
        .map((part) => part.trim())
        .find(Boolean)

    if (!first) return null

    const withProtocol = /^https?:\/\//i.test(first) ? first : `https://${first}`

    try {
        return new URL(withProtocol).origin
    } catch {
        return withProtocol.replace(/\/+$/, '')
    }
}

export const getServerSideURL = () => {
    const candidates = [
        process.env.NEXT_PUBLIC_SITE_URL,
        process.env.COOLIFY_URL,
        process.env.COOLIFY_FQDN,
    ]

    for (const candidate of candidates) {
        const normalized = normalizeSiteUrl(candidate)
        if (normalized) return normalized
    }

    return DEFAULT_SERVER_URL
}

export const getClientSideURL = () => {
    if (canUseDOM) {
        const protocol = window.location.protocol
        const domain = window.location.hostname
        const port = window.location.port

        return `${protocol}//${domain}${port ? `:${port}` : ''}`
    }

    return getServerSideURL()
}