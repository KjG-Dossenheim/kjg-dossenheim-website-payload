import { cleanupExpiredConfirmations } from '@/collections/knallbonbonWaitlist/hooks/cleanupExpiredConfirmations'
import type { PayloadRequest } from 'payload'

/**
 * Job to cleanup expired waitlist confirmations
 *
 * This job finds and resets expired promotion confirmations, then triggers
 * promotion for the next person in line.
 *
 * To schedule this job to run daily at 1:00 AM, queue it once with a waitUntil parameter:
 *
 * ```typescript
 * // In a server component or API route:
 * import { getPayload } from 'payload'
 * import config from '@payload-config'
 * import { JOBS_QUEUE } from '@/jobs/queue'
 *
 * const payload = await getPayload({ config })
 *
 * // Calculate next 1:00 AM
 * const nextRun = new Date()
 * nextRun.setDate(nextRun.getDate() + 1)
 * nextRun.setHours(1, 0, 0, 0)
 *
 * await payload.jobs.queue({
 *   task: 'cleanupExpiredConfirmations',
 *   queue: JOBS_QUEUE,
 *   input: {},
 *   waitUntil: nextRun,
 * })
 * ```
 *
 * The job will need to be re-queued after each run. For automatic rescheduling,
 * consider using a cron service (Coolify scheduled tasks, GitHub Actions, etc.)
 * to call an API endpoint that queues this job.
 */
export const cleanupExpiredConfirmationsJob = {
  slug: 'cleanupExpiredConfirmations',
  interfaceName: 'CleanupExpiredConfirmationsJob',
  handler: async ({ req }: { req: PayloadRequest }) => {
    try {
      req.payload.logger.info('Starting scheduled cleanup of expired confirmations...')

      await cleanupExpiredConfirmations(req.payload)

      req.payload.logger.info('Cleanup job completed successfully')

      return {
        output: {},
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error)
      req.payload.logger.error(`Error in cleanup job: ${errorMessage}`)
      return {
        state: 'failed' as const,
        errorMessage: error instanceof Error ? error.message : 'Unknown error occurred',
      }
    }
  },
  inputSchema: [],
  retries: 3,
} satisfies import('payload').TaskConfig
