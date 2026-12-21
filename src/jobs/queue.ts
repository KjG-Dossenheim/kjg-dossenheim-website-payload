/**
 * Queue this server enqueues jobs on and processes via `jobs.autoRun`.
 *
 * Local dev and the hosted server share the same database, so job processing
 * is scoped per environment: without a distinct queue, whichever server polls
 * first would execute the other environment's jobs.
 *
 * Override with `JOBS_QUEUE` (e.g. `local` locally, `hosted` on the deployed
 * server). Defaults to `local` in development and `default` in production.
 */
export const JOBS_QUEUE =
  process.env.JOBS_QUEUE?.trim() || (process.env.NODE_ENV === 'production' ? 'default' : 'local')
