# Payload Jobs

This directory contains Payload CMS job tasks, workflows, and shared job helpers that run asynchronously via the `payload-jobs` MongoDB collection.

## Directory Structure

```text
src/jobs/
├── queue.ts                                 # Environment-scoped JOBS_QUEUE constant
├── README.md
├── pretix/                                  # Pretix API helpers & Zod schemas (non-task modules)
│   ├── fetchIndividualOrder.ts
│   ├── syncUserExportData.ts
│   └── schemas/orderPosition.ts
├── tasks/
│   ├── pretix/
│   │   ├── importPretixCustomers.ts
│   │   ├── importPretixOrders.ts
│   │   └── syncPretixStatus.ts
│   ├── tannenbaumaktion/
│   │   ├── sendTannenbaumMeldungEmails.ts
│   │   └── sendTannenbaumMeldungWhatsapp.ts
│   └── forms/
│       ├── sendKontaktAdminEmail.ts
│       ├── sendKontaktConfirmationEmail.ts
│       ├── sendMembershipApplicationAdminEmail.ts
│       └── sendMembershipApplicationConfirmationEmail.ts
└── workflows/
    ├── tannenbaumMeldung.ts
    ├── kontakt.ts
    ├── membershipApplication.ts
    └── pretixFullImport.ts
```

## Available Tasks

All tasks are registered in `src/payload.config.ts` under `jobs.tasks`.

| Slug | Trigger | Purpose |
| --- | --- | --- |
| `importPretixCustomers` | Admin `ImportPretixCustomers` action / `pretixFullImport` workflow | Imports Pretix customers into `sommerfreizeitUsers` |
| `importPretixOrders` | Admin `ImportPretixOrders` action / `pretixFullImport` workflow | Imports Pretix orders into `sommerfreizeitOrders` / `sommerfreizeitAnmeldung` |
| `syncPretixStatus` | Manual queue | Fetches Pretix orders and syncs `status`/`pretixStatus` into Anmeldungen |
| `sendTannenbaumMeldungEmails` | `processTannenbaumMeldung` workflow | Sends confirmation email + admin notification for a Tannenbaum-Meldung |
| `sendTannenbaumMeldungWhatsapp` | `processTannenbaumMeldung` workflow | Posts the report to the Tannenbaumaktion WhatsApp group via `src/utilities/integrations/openwa.ts` |
| `sendKontaktAdminEmail` | `processKontakt` workflow | Sends Kontakt admin notification email (with `replyTo`) |
| `sendKontaktConfirmationEmail` | `processKontakt` workflow | Sends Kontakt sender confirmation email |
| `sendMembershipApplicationAdminEmail` | `processMembershipApplication` workflow | Sends Mitgliedsantrag admin notification email |
| `sendMembershipApplicationConfirmationEmail` | `processMembershipApplication` workflow | Sends Mitgliedsantrag applicant confirmation email |

## Available Workflows

All workflows are registered in `src/payload.config.ts` under `jobs.workflows`. Each task inside a workflow runs with a stable `taskID`, so retries resume from the failing step without re-running completed tasks.

| Slug | Trigger | Steps |
| --- | --- | --- |
| `processTannenbaumMeldung` | `tannenbaumaktion/melden/actions.ts` | `send-emails` → `send-whatsapp` |
| `processKontakt` | `kontakt/actions.ts` | `send-admin` → `send-confirmation` |
| `processMembershipApplication` | `membershipApplication` `afterChange` hook | `send-admin` → `send-confirmation` |
| `pretixFullImport` | Manual / future admin action (exclusive concurrency per event) | `import-customers` → `import-orders` |

## How Jobs Work

- `jobs.autoRun` is enabled in `src/payload.config.ts` with cron `* * * * *` (every minute, batch limit 100) on `JOBS_QUEUE`.
- Queue tasks with `payload.jobs.queue({ task, queue: JOBS_QUEUE, input })` or workflows with `payload.jobs.queue({ workflow, queue: JOBS_QUEUE, input })`.
- Local dev and the hosted server share the same database, so jobs are scoped per environment via `JOBS_QUEUE` (`src/jobs/queue.ts`). It defaults to `local` in development and `default` in production; override with `JOBS_QUEUE`.
- `better-auth` magic link and OTP emails intentionally stay inline because users wait for them during login.
- The `payload-jobs` collection is visible to and manageable by staff (`users` collection) only.

## Creating New Jobs

1. Add a task under `src/jobs/tasks/<domain>/<name>.ts` (and optionally a workflow under `src/jobs/workflows/<name>.ts`).
2. Export a config object with `slug`, `interfaceName`, `inputSchema`, `retries`, and `handler` (`satisfies TaskConfig` / `satisfies WorkflowConfig`).
3. Register it in `src/payload.config.ts` under `jobs.tasks` / `jobs.workflows`.
4. Run `pnpm generate:types` to update `src/payload-types.ts`.

## Resources

- [Payload Jobs Queue Documentation](https://payloadcms.com/docs/jobs-queue/overview)
- [Payload Tasks Documentation](https://payloadcms.com/docs/jobs-queue/tasks)
- [Payload Workflows Documentation](https://payloadcms.com/docs/jobs-queue/workflows)
