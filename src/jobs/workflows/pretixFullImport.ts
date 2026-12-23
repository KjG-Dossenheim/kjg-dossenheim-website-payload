import type { WorkflowConfig } from 'payload'

type PretixFullImportInput = {
  maxPages?: number
  pretixEventId?: string
  statuses?: string
  updateExisting?: boolean
  syncUserData?: boolean
}

export const pretixFullImportWorkflow = {
  slug: 'pretixFullImport',
  interfaceName: 'PretixFullImportWorkflow',
  concurrency: {
    key: ({ input }) => {
      const eventId = (input as PretixFullImportInput)?.pretixEventId?.trim()
      return eventId ? `pretix-full-import:${eventId}` : 'pretix-full-import:all'
    },
    exclusive: true,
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
  handler: async ({ job, tasks }) => {
    const input = (job.input ?? {}) as PretixFullImportInput

    await tasks.importPretixCustomers('import-customers', {
      input: {
        maxPages: input.maxPages,
        updateExisting: input.updateExisting,
      },
    })

    await tasks.importPretixOrders('import-orders', {
      input: {
        maxPages: input.maxPages,
        pretixEventId: input.pretixEventId,
        statuses: input.statuses,
        updateExisting: input.updateExisting,
        syncUserData: input.syncUserData,
      },
    })
  },
} satisfies WorkflowConfig
