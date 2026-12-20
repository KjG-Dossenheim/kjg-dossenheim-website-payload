import sharp from 'sharp'

const TILE_SIZE = 256
const ZOOM = 18
const IMAGE_WIDTH = 600
const IMAGE_HEIGHT = 300
const OSM_TILE_URL = 'https://tile.openstreetmap.org'
const OSM_USER_AGENT =
  'kjg-dossenheim-website/1.0 (https://kjg-dossenheim.org; info@kjg-dossenheim.org)'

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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const lat = Number(searchParams.get('lat'))
  const lng = Number(searchParams.get('lng'))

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

  try {
    const image = await renderMapImage(lat, lng)

    return new Response(new Uint8Array(image), {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control':
          'public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800',
      },
    })
  } catch (error) {
    console.error('Failed to render static map image:', error)
    return new Response('Karte konnte nicht geladen werden', { status: 502 })
  }
}
