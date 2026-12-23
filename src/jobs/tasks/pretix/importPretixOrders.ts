import type { Payload, PayloadRequest } from 'payload'
import { pretixOrderListSchema, type PretixOrder } from '@/types/pretixSchema'
import {
  buildPretixEndpoint,
  fetchPretixPage,
  getPretixConfig,
  normalizeOrderCode,
  parseMaxPages,
  parseStatuses,
  toNonEmpty,
  toOptionalNonEmpty,
} from '@/utilities/integrations/pretix'
import { syncUserExportData } from '@/jobs/pretix/syncUserExportData'

type ImportPretixOrdersInput = {
  maxPages?: number
  pretixEventId?: string
  statuses?: string
  updateExisting?: boolean
  syncUserData?: boolean
}

type SommerfreizeitOrderDoc = {
  id: string
  orderCode: string
}

/** Fetches a single page of orders from the Pretix API, validated against the orders schema. */
async function fetchOrdersPage(args: {
  baseUrl: string
  organizer: string
  token: string
  page: number
  pretixEventId?: string
  statuses?: string[]
}) {
  const endpoint = buildPretixEndpoint({
    baseUrl: args.baseUrl,
    organizer: args.organizer,
    resource: 'orders',
    page: args.page,
    pretixEventId: args.pretixEventId,
    statuses: args.statuses,
  })

  const json = await fetchPretixPage<unknown>(endpoint, args.token)
  return pretixOrderListSchema.parse(json)
}

/** Order data to persist, derived from PretixOrder fields plus organizer and resolved relationships. */
type OrderCreateData = {
  organizer: string
  orderCode: string
  status: PretixOrder['status']
  testMode: PretixOrder['testmode']
  email: PretixOrder['email']
  total: PretixOrder['total']
  datetime: PretixOrder['datetime']
  expires: PretixOrder['expires']
  pretixEventId: PretixOrder['event']
  requireApproval: PretixOrder['require_approval']
  event?: string
  sommerfreizeitAnmeldungen: string[]
}

/** Tracking info for an order that was created or updated, used for export sync and reporting. */
type OrderTrackingInfo = {
  id: string
  orderCode: string
  pretixEventId: string | undefined
}

/**
 * Creates a batch of new order documents in parallel.
 * Returns the count of successfully created orders and their tracking info.
 */
async function batchCreateOrders(
  payload: Payload,
  orders: OrderCreateData[],
  errors: string[],
): Promise<{ created: number; createdOrders: OrderTrackingInfo[] }> {
  if (orders.length === 0) {
    return { created: 0, createdOrders: [] }
  }

  const results = await Promise.allSettled(
    orders.map((data) =>
      payload.create({
        collection: 'sommerfreizeitOrders',
        data,
        depth: 0,
        draft: false,
        overrideAccess: true,
      }),
    ),
  )

  let created = 0
  const createdOrders: OrderTrackingInfo[] = []

  for (const result of results) {
    if (result.status === 'fulfilled') {
      created += 1
      const doc = result.value as { id: string; orderCode: string; pretixEventId?: string }
      createdOrders.push({
        id: doc.id,
        orderCode: doc.orderCode,
        pretixEventId: doc.pretixEventId ?? undefined,
      })
    } else {
      errors.push(`Create failed: ${result.reason instanceof Error ? result.reason.message : String(result.reason)}`)
    }
  }

  return { created, createdOrders }
}

/**
 * Updates a batch of existing order documents in parallel.
 * Returns the tracking info for successfully updated orders.
 */
async function batchUpdateOrders(
  payload: Payload,
  updates: Array<{
    id: string
    data: OrderCreateData
  }>,
  errors: string[],
): Promise<{ updated: number; updatedOrders: OrderTrackingInfo[] }> {
  if (updates.length === 0) {
    return { updated: 0, updatedOrders: [] }
  }

  const results = await Promise.allSettled(
    updates.map(({ id, data }) =>
      payload.update({
        collection: 'sommerfreizeitOrders',
        id,
        data,
        depth: 0,
        draft: false,
        overrideAccess: true,
      }),
    ),
  )

  let updated = 0
  const updatedOrders: OrderTrackingInfo[] = []

  for (let i = 0; i < results.length; i++) {
    const result = results[i]
    if (result.status === 'fulfilled') {
      updated += 1
      const entry = updates[i]
      updatedOrders.push({
        id: entry.id,
        orderCode: normalizeOrderCode(entry.data.orderCode),
        pretixEventId: typeof entry.data.pretixEventId === 'string' ? entry.data.pretixEventId : undefined,
      })
    } else {
      errors.push(`Update failed: ${result.reason instanceof Error ? result.reason.message : String(result.reason)}`)
    }
  }

  return { updated, updatedOrders }
}

/**
 * Bulk-fetches `sommerfreizeitEvents` and returns a lookup map: `pretixEventId` → event doc ID.
 * Read-only so event relationships can be written in the single order create/update call.
 */
async function buildEventIdByPretixIdMap(
  payload: Payload,
  pretixEventIds: string[],
): Promise<Map<string, string>> {
  const eventIdByPretixId = new Map<string, string>()

  if (pretixEventIds.length === 0) {
    return eventIdByPretixId
  }

  const eventsResult = await payload.find({
    collection: 'sommerfreizeitEvents',
    where: {
      pretixEventId: {
        in: pretixEventIds,
      },
    },
    limit: pretixEventIds.length,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })

  for (const event of eventsResult.docs) {
    const pretixId = (event as { pretixEventId?: string }).pretixEventId

    if (pretixId && !eventIdByPretixId.has(pretixId)) {
      eventIdByPretixId.set(pretixId, event.id as string)
    }
  }

  return eventIdByPretixId
}

/**
 * Bulk-fetches `sommerfreizeitAnmeldung` documents matching any of the given order codes
 * and returns a lookup map: normalized `orderCode` → array of Anmeldung doc IDs.
 * Read-only so Anmeldung relationships can be written in the single order create/update call.
 */
async function buildAnmeldungIdsByOrderCodeMap(
  payload: Payload,
  orderCodes: string[],
): Promise<Map<string, string[]>> {
  const anmeldungIdsByOrderCode = new Map<string, string[]>()

  if (orderCodes.length === 0) {
    return anmeldungIdsByOrderCode
  }

  const anmeldungenResult = await payload.find({
    collection: 'sommerfreizeitAnmeldung',
    where: {
      pretixOrderCode: {
        in: orderCodes,
      },
    },
    limit: 0, // fetch all matching
    depth: 0,
    pagination: false,
    overrideAccess: true,
  })

  for (const anmeldung of anmeldungenResult.docs) {
    const pretixOrderCode = normalizeOrderCode(
      (anmeldung as { pretixOrderCode?: string }).pretixOrderCode,
    )

    if (!pretixOrderCode) {
      continue
    }

    const list = anmeldungIdsByOrderCode.get(pretixOrderCode)

    if (list) {
      list.push(anmeldung.id as string)
    } else {
      anmeldungIdsByOrderCode.set(pretixOrderCode, [anmeldung.id as string])
    }
  }

  return anmeldungIdsByOrderCode
}

export const importPretixOrdersJob = {
  slug: 'importPretixOrders',
  interfaceName: 'ImportPretixOrdersJob',
  handler: async ({ req, input }: { req: PayloadRequest; input: unknown }) => {
    const errors: string[] = []

    try {
      const jobInput = (input ?? {}) as ImportPretixOrdersInput

      // Validate environment configuration early
      const { baseUrl, organizer, token } = getPretixConfig()

      const maxPages = parseMaxPages(jobInput.maxPages)
      const pretixEventId = toOptionalNonEmpty(jobInput.pretixEventId)
      const statusFilter = parseStatuses(
        toNonEmpty(jobInput.statuses),
        req.payload.logger,
      )
      const updateExisting = jobInput.updateExisting ?? true
      const syncUserData = jobInput.syncUserData ?? true

      req.payload.logger.info(
        `Starting Pretix order import (organizer=${organizer}, pretixEventId=${pretixEventId || 'none'}, statuses=${statusFilter.length > 0 ? statusFilter.join(',') : 'none'}, updateExisting=${updateExisting}, syncUserData=${syncUserData})`,
      )

      // ── Phase 1: Fetch all pages ──────────────────────────────────────
      let page = 1
      let imported = 0
      let updated = 0
      let skippedExisting = 0
      const allOrders: Awaited<ReturnType<typeof fetchOrdersPage>>['results'] = []

      while (true) {
        if (maxPages !== undefined && page > maxPages) {
          break
        }

        const pageResult = await fetchOrdersPage({
          baseUrl,
          organizer,
          token,
          page,
          pretixEventId,
          statuses: statusFilter.length > 0 ? statusFilter : undefined,
        })

        for (const order of pageResult.results) {
          allOrders.push(order)
        }

        if (!pageResult.next) {
          break
        }

        page += 1
      }

      // ── Phase 2: Look up existing orders ──────────────────────────────
      // Normalize order codes once; deduplicate with a Map for O(1) lookup
      const normalizedCodeToOrder = new Map<string, (typeof allOrders)[number]>()

      for (const order of allOrders) {
        const code = normalizeOrderCode(order.code)

        if (code) {
          // First occurrence wins (shouldn't have duplicates, but be safe)
          if (!normalizedCodeToOrder.has(code)) {
            normalizedCodeToOrder.set(code, order)
          }
        }
      }

      const orderCodes = Array.from(normalizedCodeToOrder.keys())

      const existingOrders = orderCodes.length > 0
        ? await req.payload.find({
          collection: 'sommerfreizeitOrders',
          where: {
            orderCode: {
              in: orderCodes,
            },
          },
          limit: orderCodes.length,
          depth: 0,
          pagination: false,
          overrideAccess: true,
        })
        : { docs: [] as SommerfreizeitOrderDoc[] }

      const existingOrdersByCode = new Map(
        existingOrders.docs.map((doc) => [normalizeOrderCode(doc.orderCode), doc]),
      )

      // Collect unique pretixEventIds so we can resolve relationships before writing.
      const pretixEventIds = Array.from(
        new Set(
          Array.from(normalizedCodeToOrder.values())
            .map((order) => order.event)
            .filter((id): id is string => typeof id === 'string' && id.length > 0),
        ),
      )

      // ── Phase 2b: Pre-fetch relationships (read-only — avoids write conflicts) ─
      const [eventIdByPretixId, anmeldungIdsByOrderCode] = await Promise.all([
        buildEventIdByPretixIdMap(req.payload, pretixEventIds),
        buildAnmeldungIdsByOrderCodeMap(req.payload, orderCodes),
      ])

      // ── Phase 3: Single create/update per order with relationships included ─
      const toCreate: OrderCreateData[] = []
      const toUpdate: Array<{ id: string; data: OrderCreateData }> = []

      for (const [orderCode, order] of normalizedCodeToOrder) {
        const resolvedEventId =
          typeof order.event === 'string' ? eventIdByPretixId.get(order.event) : undefined

        const data: OrderCreateData = {
          organizer,
          orderCode,
          status: order.status,
          testMode: order.testmode,
          email: order.email,
          total: order.total,
          datetime: order.datetime,
          expires: order.expires,
          pretixEventId: order.event,
          requireApproval: order.require_approval,
          ...(resolvedEventId ? { event: resolvedEventId } : {}),
          sommerfreizeitAnmeldungen: anmeldungIdsByOrderCode.get(orderCode) ?? [],
        }

        const existing = existingOrdersByCode.get(orderCode) ?? null

        if (!existing) {
          toCreate.push(data)
        } else if (!updateExisting) {
          skippedExisting += 1
        } else {
          toUpdate.push({ id: existing.id, data })
        }
      }

      // Each order ID/code is unique, so parallel creates/updates never touch the same document.
      const [createResult, updateResult] = await Promise.all([
        batchCreateOrders(req.payload, toCreate, errors),
        batchUpdateOrders(req.payload, toUpdate, errors),
      ])

      imported += createResult.created
      updated += updateResult.updated

      const allProcessedOrders: OrderTrackingInfo[] = [
        ...createResult.createdOrders,
        ...updateResult.updatedOrders,
      ]

      const eventsResolved = allProcessedOrders.filter(
        (o) => o.pretixEventId && eventIdByPretixId.has(o.pretixEventId),
      ).length
      const anmeldungenLinked = allProcessedOrders.length

      // ── Phase 4: Sync export data on sommerfreizeitUsers after order writes ─
      const userExportSynced = syncUserData
        ? await syncUserExportData(req.payload, allProcessedOrders, normalizedCodeToOrder, errors)
        : 0

      // ── Phase 5: Report results ───────────────────────────────────────
      const summaryParts = [
        `Pretix order import finished (imported=${imported}, updated=${updated}, skippedExisting=${skippedExisting})`,
      ]

      if (eventsResolved > 0 || anmeldungenLinked > 0) {
        summaryParts.push(
          `relationships resolved (events=${eventsResolved}, anmeldungen=${anmeldungenLinked})`,
        )
      }

      if (userExportSynced > 0) {
        summaryParts.push(`export data synced to ${userExportSynced} account(s)`)
      }

      if (errors.length > 0) {
        summaryParts.push(`${errors.length} error(s) during import: ${errors.join('; ')}`)
      }

      req.payload.logger.info(summaryParts.join('. '))

      return {
        output: {
          imported,
          updated,
          skippedExisting,
          eventsResolved,
          anmeldungenLinked,
          userExportSynced,
          errors: errors.length > 0 ? errors : undefined,
        },
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      req.payload.logger.error(`Error in importPretixOrders job: ${errorMessage}`)

      return {
        state: 'failed' as const,
        errorMessage: error instanceof Error ? error.message : 'Unknown error occurred',
      }
    }
  },
  inputSchema: [
    {
      name: 'maxPages',
      type: 'number',
      required: false,
    },
    {
      name: 'pretixEventId',
      type: 'text',
      required: false,
    },
    {
      name: 'statuses',
      type: 'text',
      required: false,
    },
    {
      name: 'updateExisting',
      type: 'checkbox',
      required: false,
      defaultValue: true,
    },
    {
      name: 'syncUserData',
      type: 'checkbox',
      required: false,
      defaultValue: true,
    },
  ],
  retries: 2,
} satisfies import('payload').TaskConfig
