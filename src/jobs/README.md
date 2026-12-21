# Payload Jobs

This directory contains Payload CMS job tasks that can be queued and executed asynchronously.

## Available Jobs

All tasks are registered in `src/payload.config.ts` under `jobs.tasks`.

| Slug                            | Trigger                                                                      | Purpose                                                                                                                                                           |
| ------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sendRegistrationEmails`        | Queued by the Knallbonbon registration action                                | Admin notification + user confirmation/waitlist email (3 retries)                                                                                                 |
| `sendConfirmationEmails`        | Queued by the Knallbonbon confirmation action                                | Confirmation success email to the user + admin notification                                                                                                       |
| `cleanupExpiredConfirmations`   | Not queued automatically — queue manually (`payload.jobs.queue`) when needed | Resets expired waitlist promotions, notifies admins, promotes the next person in line                                                                             |
| `importPretixCustomers`         | Queued by the admin `ImportPretixCustomers` action                           | Imports Pretix customers into `sommerfreizeitUsers`                                                                                                               |
| `importPretixOrders`            | Queued by the admin `ImportPretixOrders` action                              | Imports Pretix orders into `sommerfreizeitOrders` / `sommerfreizeitAnmeldung`                                                                                     |
| `syncPretixStatus`              | Not queued in code today — queue manually to reconcile statuses              | Fetches Pretix orders and syncs `status`/`pretixStatus` into orders and Anmeldungen (the collections' `afterChange` hooks already sync status changes on the fly) |
| `sendTannenbaumMeldungEmails`   | Queued by `tannenbaumaktion/melden/actions.ts`                               | Sends confirmation email to the reporter + admin notification                                                                                                     |
| `sendTannenbaumMeldungWhatsapp` | Queued by `tannenbaumaktion/melden/actions.ts`                               | Posts the report to the Tannenbaumaktion WhatsApp group via `src/utilities/openwa.ts`                                                                             |

## How Jobs Work

Jobs in Payload CMS 3.x are stored in the `payload-jobs` MongoDB collection and processed automatically:

- `jobs.autoRun` is enabled in `src/payload.config.ts` with the cron `* * * * *` (every minute, batch limit 100) on the `JOBS_QUEUE` queue, so queued jobs run without an external scheduler or cron service.
- Jobs are queued using `payload.jobs.queue({ task, queue: JOBS_QUEUE, input })`; the `waitUntil` parameter schedules a job for the future.
- Local dev and the hosted server share the same database, so jobs are scoped per environment via `JOBS_QUEUE` (`src/jobs/queue.ts`): each server only queues to and auto-runs its own queue, and never executes the other environment's jobs. `JOBS_QUEUE` defaults to `local` in development and `default` in production; override with the `JOBS_QUEUE` env var (e.g. `hosted` on the deployed server). Always pass `queue: JOBS_QUEUE` when queueing.
- Jobs can be retried automatically on failure (configured with the `retries` property).
- The `payload-jobs` collection is visible to and manageable by staff (`users` collection) only.
- Job status can be monitored through the Payload admin panel.

## Creating New Jobs

To create a new job:

1. Create a new file in `src/jobs/` with your job configuration
2. Export a task config object with `slug`, `interfaceName`, and `handler`
3. Import and add it to the `tasks` array in `src/payload.config.ts`
4. Run `pnpm generate:types` so the task slug is typed in `payload-types.ts`

Example:

```typescript
// src/jobs/myNewJob.ts
export const myNewJob = {
  slug: 'myNewJob',
  interfaceName: 'MyNewJob',
  handler: async ({ req }: any) => {
    // Your job logic here
    req.payload.logger.info('Job running...')
  },
  inputSchema: [],
  retries: 3,
} as const
```

Then add to config:

```typescript
// src/payload.config.ts
import { myNewJob } from './jobs/myNewJob'

export default buildConfig({
  // ...
  jobs: {
    tasks: [cleanupExpiredConfirmationsJob, myNewJob],
  },
})
```

## Resources

- [Payload Jobs Queue Documentation](https://payloadcms.com/docs/jobs-queue/overview)
- [Payload Tasks Documentation](https://payloadcms.com/docs/jobs-queue/tasks)
