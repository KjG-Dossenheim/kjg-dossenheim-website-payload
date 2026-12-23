const OPENWA_BASE_URL = (process.env.OPENWA_URL || 'https://openwa.kjg-dossenheim.org').replace(
  /\/$/,
  '',
)

const DEFAULT_GROUP_ID = '120363415031639977@g.us'

type OpenWaSession = {
  id: string
  status?: string
}

type SendTextResponse = {
  messageId?: string
  timestamp?: number
}

async function resolveSessionId(apiKey: string): Promise<string> {
  if (process.env.OPENWA_SESSION_ID) {
    return process.env.OPENWA_SESSION_ID
  }

  const res = await fetch(`${OPENWA_BASE_URL}/api/sessions`, {
    headers: { 'X-API-Key': apiKey, Accept: 'application/json' },
    signal: AbortSignal.timeout(15000),
  })

  if (!res.ok) {
    throw new Error(`OpenWA session lookup failed (${res.status})`)
  }

  const data: unknown = await res.json()
  const sessions: OpenWaSession[] = Array.isArray(data)
    ? (data as OpenWaSession[])
    : ((data as { sessions?: OpenWaSession[]; data?: OpenWaSession[] }).sessions ??
      (data as { data?: OpenWaSession[] }).data ??
      [])

  const session = sessions.find((s) => s.status === 'ready') ?? sessions[0]
  if (!session?.id) {
    throw new Error('No OpenWA session available')
  }

  return session.id
}

/**
 * Sends a text message to a WhatsApp group via the OpenWA gateway.
 *
 * Env:
 * - `OPENWA_API_KEY` (required) — API key for the OpenWA instance
 * - `OPENWA_URL` (optional) — defaults to `https://openwa.kjg-dossenheim.org`
 * - `OPENWA_SESSION_ID` (optional) — falls back to the first ready session
 * - `OPENWA_GROUP_ID` (optional) — defaults to the Tannenbaumaktion group
 */
export async function sendOpenWaGroupMessage(
  text: string,
  chatId: string = process.env.OPENWA_GROUP_ID || DEFAULT_GROUP_ID,
): Promise<SendTextResponse> {
  return postToOpenWa('send-text', { chatId, text })
}

type SendLocationOptions = {
  chatId?: string
  description?: string
  address?: string
}

/** Sends a native WhatsApp location pin to a group via the OpenWA gateway. */
export async function sendOpenWaGroupLocation(
  latitude: number,
  longitude: number,
  {
    chatId = process.env.OPENWA_GROUP_ID || DEFAULT_GROUP_ID,
    description,
    address,
  }: SendLocationOptions = {},
): Promise<SendTextResponse> {
  return postToOpenWa('send-location', { chatId, latitude, longitude, description, address })
}

async function postToOpenWa(
  kind: 'send-text' | 'send-location',
  body: Record<string, unknown>,
): Promise<SendTextResponse> {
  const apiKey = process.env.OPENWA_API_KEY
  if (!apiKey) {
    throw new Error('OPENWA_API_KEY is not configured')
  }

  const sessionId = await resolveSessionId(apiKey)

  const res = await fetch(
    `${OPENWA_BASE_URL}/api/sessions/${encodeURIComponent(sessionId)}/messages/${kind}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey,
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    },
  )

  if (!res.ok) {
    const responseBody = await res.text().catch(() => '')
    throw new Error(`OpenWA ${kind} failed (${res.status}): ${responseBody.slice(0, 500)}`)
  }

  return (await res.json()) as SendTextResponse
}
