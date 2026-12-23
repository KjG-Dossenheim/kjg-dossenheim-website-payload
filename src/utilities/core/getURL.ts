import canUseDOM from '@/utilities/client/canUseDOM'

const DEFAULT_SERVER_URL = 'http://localhost:3000'

let hasWarnedMissingSiteUrl = false

const normalizeSiteUrl = (value?: string): string | null => {
    const trimmed = value?.trim()
    if (!trimmed) return null

    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`

    try {
        return new URL(withProtocol).origin
    } catch {
        return null
    }
}

export const getServerSideURL = (): string => {
    const normalized = normalizeSiteUrl(process.env.SITE_URL)
    if (normalized) return normalized

    if (process.env.NODE_ENV === 'production' && !hasWarnedMissingSiteUrl) {
        hasWarnedMissingSiteUrl = true
        console.warn(
            `[getServerSideURL] SITE_URL is missing or invalid; falling back to ${DEFAULT_SERVER_URL}.`,
        )
    }

    return DEFAULT_SERVER_URL
}

export const getClientSideURL = (): string =>
    canUseDOM ? window.location.origin : getServerSideURL()
