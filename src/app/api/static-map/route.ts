import sharp from 'sharp'
import {
  formatStaticMapCoordinate,
  hasStaticMapSigningSecret,
  isStaticMapSignatureValid,
} from '@/utilities/integrations/staticMap'

const TILE_SIZE = 256
const ZOOM = 18
const IMAGE_WIDTH = 600
const IMAGE_HEIGHT = 300
const OSM_TILE_URL = 'https://tile.openstreetmap.org'
const OSM_USER_AGENT =
  'kjg-dossenheim-website/1.0 (https://kjg-dossenheim.org; info@kjg-dossenheim.org)'

const RATE_LIMIT_WINDOW_MS = 60_000
const MAX_REQUESTS_PER_IP = 30
const MAX_REQUESTS_GLOBAL = 120
const MAX_TRACKED_IPS = 5_000
const MAX_CONCURRENT_RENDERS = 4
const RENDER_CACHE_TTL_MS = 24 * 60 * 60 * 1000
const MAX_CACHED_MAPS = 50

const requestsByIp = new Map<string, number[]>()
let globalRequestTimestamps: number[] = []
let activeRenders = 0
const renderedMaps = new Map<string, { image: Buffer; createdAt: number }>()

const MARKER_SVG = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="40" viewBox="0 0 32 40">
    <path d="M16 0C7.163 0 0 7.163 0 16c0 10 16 24 16 24s16-14 16-24C32 7.163 24.837 0 16 0z" fill="#dc2626" stroke="#ffffff" stroke-width="2"/>
    <circle cx="16" cy="16" r="6" fill="#ffffff"/>
  </svg>`,
)

function lonToWorldPixel(lng: number, zoom: number) {
  return ((lng + 180) / 360) * 2 ** zoom * TILE_SIZE
}

function latToWorldPixel(lat: number, zoom: number) {
  const latRad = (lat * Math.PI) / 180
  return (
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) *
    2 ** zoom *
    TILE_SIZE
  )
}

async function renderMapImage(lat: number, lng: number) {
  const centerX = lonToWorldPixel(lng, ZOOM)
  const centerY = latToWorldPixel(lat, ZOOM)
  const leftWorld = Math.round(centerX - IMAGE_WIDTH / 2)
  const topWorld = Math.round(centerY - IMAGE_HEIGHT / 2)

  const startTileX = Math.floor(leftWorld / TILE_SIZE)
  const endTileX = Math.floor((leftWorld + IMAGE_WIDTH - 1) / TILE_SIZE)
  const startTileY = Math.floor(topWorld / TILE_SIZE)
  const endTileY = Math.floor((topWorld + IMAGE_HEIGHT - 1) / TILE_SIZE)
  const maxTile = 2 ** ZOOM

  const tileRequests: { tx: number; ty: number }[] = []
  for (let ty = startTileY; ty <= endTileY; ty++) {
    if (ty < 0 || ty >= maxTile) continue
    for (let tx = startTileX; tx <= endTileX; tx++) {
      tileRequests.push({ tx, ty })
    }
  }

  const tiles = await Promise.all(
    tileRequests.map(async ({ tx, ty }) => {
      const wrappedX = ((tx % maxTile) + maxTile) % maxTile
      const tileUrl = `${OSM_TILE_URL}/${ZOOM}/${wrappedX}/${ty}.png`
      const response = await fetch(tileUrl, {
        headers: { 'User-Agent': OSM_USER_AGENT },
        next: { revalidate: 604800 },
      })

      if (!response.ok) {
        throw new Error(`Tile request failed with ${response.status}: ${tileUrl}`)
      }

      return { tx, ty, buffer: Buffer.from(await response.arrayBuffer()) }
    }),
  )

  const composites: sharp.OverlayOptions[] = []

  for (const { tx, ty, buffer } of tiles) {
    let destLeft = tx * TILE_SIZE - leftWorld
    let destTop = ty * TILE_SIZE - topWorld
    let extractLeft = 0
    let extractTop = 0
    let extractWidth = TILE_SIZE
    let extractHeight = TILE_SIZE

    if (destLeft < 0) {
      extractLeft = -destLeft
      extractWidth -= extractLeft
      destLeft = 0
    }

    if (destTop < 0) {
      extractTop = -destTop
      extractHeight -= extractTop
      destTop = 0
    }

    if (destLeft + extractWidth > IMAGE_WIDTH) {
      extractWidth = IMAGE_WIDTH - destLeft
    }

    if (destTop + extractHeight > IMAGE_HEIGHT) {
      extractHeight = IMAGE_HEIGHT - destTop
    }

    if (extractWidth <= 0 || extractHeight <= 0) continue

    const croppedTile = await sharp(buffer)
      .extract({
        left: Math.round(extractLeft),
        top: Math.round(extractTop),
        width: Math.round(extractWidth),
        height: Math.round(extractHeight),
      })
      .png()
      .toBuffer()

    composites.push({
      input: croppedTile,
      left: Math.round(destLeft),
      top: Math.round(destTop),
    })
  }

  composites.push({
    input: MARKER_SVG,
    left: Math.round(IMAGE_WIDTH / 2 - 16),
    top: Math.round(IMAGE_HEIGHT / 2 - 40),
  })

  return sharp({
    create: {
      width: IMAGE_WIDTH,
      height: IMAGE_HEIGHT,
      channels: 3,
      background: { r: 229, g: 231, b: 235 },
    },
  })
    .composite(composites)
    .png()
    .toBuffer()
}

function getClientIp(request: Request) {
  const forwardedFor = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  if (forwardedFor) return forwardedFor
  return request.headers.get('x-real-ip') || request.headers.get('cf-connecting-ip') || 'unknown'
}

function checkRateLimit(ip: string, now: number) {
  globalRequestTimestamps = globalRequestTimestamps.filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS,
  )

  if (globalRequestTimestamps.length >= MAX_REQUESTS_GLOBAL) {
    const oldest = globalRequestTimestamps[0] ?? now
    return {
      limited: true,
      retryAfterSeconds: Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000)),
    }
  }

  const recentForIp = (requestsByIp.get(ip) ?? []).filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS,
  )

  if (recentForIp.length >= MAX_REQUESTS_PER_IP) {
    requestsByIp.set(ip, recentForIp)
    const oldest = recentForIp[0] ?? now
    return {
      limited: true,
      retryAfterSeconds: Math.max(1, Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000)),
    }
  }

  recentForIp.push(now)
  requestsByIp.set(ip, recentForIp)
  globalRequestTimestamps.push(now)

  if (requestsByIp.size > MAX_TRACKED_IPS) {
    for (const [key, timestamps] of requestsByIp) {
      if (timestamps.every((timestamp) => now - timestamp >= RATE_LIMIT_WINDOW_MS)) {
        requestsByIp.delete(key)
      }
    }
  }

  return { limited: false, retryAfterSeconds: 0 }
}

function getCachedMap(key: string, now: number) {
  const entry = renderedMaps.get(key)
  if (!entry) return null
  if (now - entry.createdAt >= RENDER_CACHE_TTL_MS) {
    renderedMaps.delete(key)
    return null
  }
  return entry.image
}

function cacheMap(key: string, image: Buffer, now: number) {
  if (renderedMaps.size >= MAX_CACHED_MAPS) {
    const oldestKey = renderedMaps.keys().next().value
    if (oldestKey) renderedMaps.delete(oldestKey)
  }
  renderedMaps.set(key, { image, createdAt: now })
}

function imageResponse(image: Buffer) {
  return new Response(new Uint8Array(image), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control':
        'public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800',
    },
  })
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const latParam = searchParams.get('lat')
  const lngParam = searchParams.get('lng')
  const signature = searchParams.get('sig')

  if (!latParam || !lngParam) {
    return new Response('Ungültige Koordinaten', { status: 400 })
  }

  const lat = Number(latParam)
  const lng = Number(lngParam)

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -85.0511 ||
    lat > 85.0511 ||
    lng < -180 ||
    lng > 180
  ) {
    return new Response('Ungültige Koordinaten', { status: 400 })
  }

  if (!hasStaticMapSigningSecret()) {
    console.error('Static map signing secret is not configured')
    return new Response('Karte konnte nicht geladen werden', { status: 500 })
  }

  if (!isStaticMapSignatureValid(lat, lng, signature)) {
    return new Response('Ungültige oder fehlende Signatur', { status: 403 })
  }

  const now = Date.now()
  const rateLimit = checkRateLimit(getClientIp(request), now)
  if (rateLimit.limited) {
    return new Response('Zu viele Anfragen – bitte später erneut versuchen.', {
      status: 429,
      headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) },
    })
  }

  const cacheKey = `${formatStaticMapCoordinate(lat)},${formatStaticMapCoordinate(lng)}`
  const cachedImage = getCachedMap(cacheKey, now)
  if (cachedImage) {
    return imageResponse(cachedImage)
  }

  if (activeRenders >= MAX_CONCURRENT_RENDERS) {
    return new Response('Zu viele Anfragen – bitte später erneut versuchen.', {
      status: 429,
      headers: { 'Retry-After': '2' },
    })
  }

  activeRenders += 1
  try {
    const image = await renderMapImage(lat, lng)
    cacheMap(cacheKey, image, now)
    return imageResponse(image)
  } catch (error) {
    console.error('Failed to render static map image:', error)
    return new Response('Karte konnte nicht geladen werden', { status: 502 })
  } finally {
    activeRenders -= 1
  }
}
