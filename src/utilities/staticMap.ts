import { createHmac, timingSafeEqual } from 'node:crypto'

const SIGNATURE_CONTEXT = 'static-map:v1'

function getStaticMapSecret() {
  return process.env.STATIC_MAP_SECRET || process.env.PAYLOAD_SECRET || null
}

export function formatStaticMapCoordinate(value: number) {
  return value.toFixed(6)
}

function createStaticMapSignature(secret: string, lat: string, lng: string) {
  return createHmac('sha256', secret)
    .update(`${SIGNATURE_CONTEXT}:${lat},${lng}`)
    .digest('base64url')
}

export function hasStaticMapSigningSecret() {
  return getStaticMapSecret() !== null
}

export function buildStaticMapUrl(baseUrl: string, lat: number, lng: number) {
  const latParam = formatStaticMapCoordinate(lat)
  const lngParam = formatStaticMapCoordinate(lng)
  const params = new URLSearchParams({ lat: latParam, lng: lngParam })
  const secret = getStaticMapSecret()

  if (secret) {
    params.set('sig', createStaticMapSignature(secret, latParam, lngParam))
  }

  return `${baseUrl.replace(/\/+$/, '')}/api/static-map?${params.toString()}`
}

export function isStaticMapSignatureValid(lat: number, lng: number, signature: string | null) {
  const secret = getStaticMapSecret()
  if (!secret || !signature) return false

  const expected = createStaticMapSignature(
    secret,
    formatStaticMapCoordinate(lat),
    formatStaticMapCoordinate(lng),
  )
  const expectedBuffer = Buffer.from(expected)
  const providedBuffer = Buffer.from(signature)

  return (
    expectedBuffer.length === providedBuffer.length &&
    timingSafeEqual(expectedBuffer, providedBuffer)
  )
}
