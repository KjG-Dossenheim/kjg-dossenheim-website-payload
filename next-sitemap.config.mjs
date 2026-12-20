const normalizeSiteUrl = (value) => {
  if (!value) return null

  const first = String(value)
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

const siteUrl =
  normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL) ||
  normalizeSiteUrl(process.env.COOLIFY_URL) ||
  normalizeSiteUrl(process.env.COOLIFY_FQDN) ||
  'http://localhost:3000'

/** @type {import('next-sitemap').IConfig} */
const config = {
  siteUrl,
  generateIndexSitemap: false, // (optional)
  generateRobotsTxt: true, // (optional)
  exclude: ['/blog-sitemap.xml'], // <= exclude here
  robotsTxtOptions: {
    additionalSitemaps: [
      `${siteUrl}/blog-sitemap.xml`, // <==== Add here
    ],
  },
};

export default config;