<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# KjG Dossenheim website — agent guide

Next.js 16 App Router + Payload CMS 3.97 website for a Catholic youth organization in Dossenheim, Germany. UI, emails, admin labels and copy are **German-first**. Package manager: pnpm.

## Ground truth & docs

- Schema/config truth: `src/payload.config.ts` (collections, globals, plugins, jobs, admin views).
- Setup and env vars: [README.md](README.md). Jobs: [src/jobs/README.md](src/jobs/README.md). Next.js 16 APIs: `node_modules/next/dist/docs/`.
- Check registration, not file presence: `payload.config.ts` is the source of truth for registered collections, globals, and jobs.

## Stack

- Next.js 16.5 (App Router, `output: 'standalone'`, deployed on Coolify/Railpack), React 19, TypeScript 5.9 strict.
- Payload 3.97 with MongoDB (`@payloadcms/db-mongodb`), Lexical editor (format/list/link features only, **no custom blocks**), plugins: SEO, form-builder (`forms`, `form-submissions`), import-export (`exports`, `imports`), S3 storage (Cloudflare R2), `@delmaredigital/payload-better-auth` (`sessions`, `accounts`, `verifications`), enhanced sidebar (disabled).
- Tailwind CSS 4 (CSS-first, no config file) · shadcn/ui on Base UI (`@base-ui/react`, style `base-vega` in `components.json`; a few `radix-ui` imports) · lucide-react · sonner · react-hook-form + zod 4 · maplibre-gl (mapcn in `src/components/ui/map.tsx`) · React Email · `@react-pdf/renderer` · recharts.

## Commands & verification

- `pnpm dev` — dev server. `pnpm devsafe` — wipe `.next` then dev. `pnpm build` — production build; `pnpm start`.
- `pnpm lint` — ESLint flat config; `pnpm lint:fix` to auto-fix. Warnings (`no-explicit-any`, unused vars) do not fail lint.
- `npx tsc --noEmit` — typecheck (no script).
- `pnpm generate:types` — regenerate `src/payload-types.ts` after any collection/global/job schema change.
- `pnpm generate:importmap` — regenerate `src/app/(payload)/admin/importMap.js` after changing admin components/views/actions referenced from config.
- `pnpm email-dev` — React Email preview server on :3030 (renders `src/emails/`).
- `ANALYZE_BUNDLE=true pnpm build` — bundle analysis.
- **No test suite** — do not add a test framework unless asked; verify with lint + tsc.

## Repo map

- `src/app/(website)/` — public German site: layout (Navbar/Footer/ThemeProvider, Umami script, Geist + Caveat fonts), ISR pages (`export const revalidate` 60–600), Server Actions in colocated `actions.ts`, sub-site `/sommerfreizeit/*`.
- `src/app/(payload)/` — Payload admin + REST/GraphQL. **Generated — never edit** `layout.tsx`, `admin/importMap.js`, `admin/[[...segments]]/page.tsx`, `api/**`.
- `src/app/api/static-map/` — only custom route handler (signed map PNG). Prefer Server Actions over new API routes.
- `src/app/robots.ts`, `src/app/sitemap.ts` — Next metadata routes (`await connection()`, `getServerSideURL()`). Static sitemap routes are auto-discovered from the `(website)` route tree (`src/utilities/core/sitemapRoutes.ts`); add new private sections to `PRIVATE_ROUTE_PREFIXES` (`src/utilities/core/privateRoutes.ts`), shared with `robots.ts`.
- `src/collections/`, `src/globals/` — Payload models (camelCase collection filenames/folders; action globals grouped under `src/globals/aktionen/`); hooks colocated in `hooks/`, custom doc controls in `beforeDocumentControls/<Name>/{index.tsx,actions.ts}`.
- `src/components/` — `admin/` (custom views, list widgets, `rowLabel/`), `common/` (shared widgets incl. `Aurora.tsx`), `email/` (shared `MailBase` = `Base.tsx` + Header/Footer), `layout/`, `ui/` (shadcn), `reui/`, `utils/RichText/`.
- `src/jobs/` — Payload jobs organized into `tasks/` (`pretix/`, `tannenbaumaktion/`, `forms/`), `workflows/`, and `pretix/` helpers + schemas.
- `src/utilities/` — grouped into `core/` (`getURL.ts`, `access.ts`, `adminAuth.ts`, `env.ts`, `verifyCaptcha.ts`, `revalidate.ts`, `sitemapRoutes.ts`, `privateRoutes.ts`), `integrations/` (`openwa.ts`, `pretix.ts`, `staticMap.ts`, `valhalla.ts`), `domain/` (`sommerfreizeitPage.ts`, `sommerfreizeitAccount.ts`, `roomAssignment.ts`, `martinsumzug.ts`, `rechtliches.ts`, `songs.ts`), `client/` (`address.ts`, `canUseDOM.ts`, `links.ts`, `web-vitals.ts`), and `validation/`.
- `src/lib/` — `utils.ts` (`cn`), `auth/` (`config.ts`, `client.ts`, `server.ts`).
- `src/emails/` — React Email `templates/` + preview wrappers (`kontakt/`, `mitgliedsantrag/`, `tannenbaumaktion/`, `_data/`). `src/types/` — Pretix types. `src/styles/` — `globals.css`, `theme.css`, `payloadStyles.css`, `typeset.css`.

## Reading & writing data

- Server Components: `const payload = await getPayload({ config })` (`payload` + `@payload-config`), then `payload.find` / `findGlobal` / `findByID`.
- Cache: `React.cache()` for per-request (`getSommerfreizeitPage`), `unstable_cache` + `revalidate`/tags for cross-request (`getMartinsumzugSongData`). After CMS edits, hooks call `revalidatePath` / `revalidateTag` (see `src/collections/blogPost/hooks/revalidatePost.ts`).
- Server Actions: `'use server'` at top, zod `safeParse`, return discriminated result objects (e.g. `{ success: false, error: 'validation-error', message: '…' }`) instead of throwing; user-facing messages in German.
- Public forms: validate captcha with `verifyCaptchaToken` (`src/utilities/core/verifyCaptcha.ts`) before writing. Writing as an anonymous visitor requires `overrideAccess: true` **plus** a comment explaining the check that replaces access control.
- Side effects after a write (email, WhatsApp) go through `payload.jobs.queue({ task, queue: JOBS_QUEUE, input })` (`JOBS_QUEUE` from `@/jobs/queue`) inside try/catch so the primary write still succeeds.
- Auth for actions/pages: `getAdminContext()` (`src/utilities/core/adminAuth.ts`) for staff actions; `getSommerfreizeitSessionUser(payload, headers)` (`src/lib/auth/server.ts`) for parent accounts; `payload.auth({ headers })` for raw Payload auth.

## Auth & access control

| Principal                | Collection slug       | Login                                              | Notes                                                             |
| ------------------------ | --------------------- | -------------------------------------------------- | ----------------------------------------------------------------- |
| Staff (admin panel)      | `users`               | Payload local auth, API key enabled                | All CMS access; no OAuth/Authentik                                |
| Parents (Sommerfreizeit) | `sommerfreizeitUsers` | better-auth: magic link + email OTP (no passwords) | `src/lib/auth/*`, `betterAuthOptions` in `src/lib/auth/config.ts` |

- Staff checks always include `user.collection === 'users'` (use `isStaff` from `src/utilities/core/access.ts`); a logged-in parent is **not** staff. Custom admin views redirect non-staff to `/admin/login`.
- Access patterns: public read `read: () => true`; staff-only `isStaff`; owner-scoped `{ id: { equals: user.id } }`. `exports`/`imports` and `forms`/`form-submissions` are locked to staff in `payload.config.ts` — keep that pattern when adding plugins.
- Draft visibility is enforced in the access `where` clause (see `blogPosts`: non-staff only see `_status: 'published'`); don't bypass it with `overrideAccess`.
- Secrets: never expose `PAYLOAD_SECRET` / `BETTER_AUTH_SECRET`; use `getRequiredEnv(name)` (`src/utilities/core/env.ts`, throws `ENV_MISSING:<name>`).
- Invariants — do not change: static-map image URLs are HMAC-signed (`STATIC_MAP_SECRET`, falls back to `PAYLOAD_SECRET`) and `/api/static-map` rejects unsigned requests with 403 and rate-limits with 429; admin server actions go through `getAdminContext()` or an equivalent `user.collection === 'users'` check.

## Payload conventions

- Registration is explicit: add collections to `collections[]`, globals to `globals[]`, jobs to `jobs.tasks[]`, admin views to `admin.components.views` in `src/payload.config.ts`. Then run `pnpm generate:types` (and `pnpm generate:importmap` if any admin component was added/changed).
- `payload.config.ts` imports collections/globals/jobs with relative `./…` paths; admin component strings use `@/…` aliases. Keep both styles there.
- Labels/descriptions in German (`labels.singular/plural`, field `label`, `admin.description`), identifiers in English; `admin.group` is set on every collection/global (values: Blog, Sommerfreizeit, Aktionen, Medien, Team, Mitgliedschaft, Einstellungen, Allgemein). Sidebar meta fields use `admin.position: 'sidebar'`; list views set `useAsTitle` / `defaultColumns`.
- Dates: admin `dateFormat: 'dd.MM.yyyy'`, field display `'dd.MM.yyyy HH:mm'`; site timezone from `NEXT_PUBLIC_DEFAULT_TIMEZONE`.
- Folder style: `src/collections/<name>/index.ts` + `hooks/` for large models, single file for small ones; globals mirror this.
- Blog (`blogPosts`) has `versions.drafts` + autosave + `schedulePublish`, `trash: true`, live preview.
- Sommerfreizeit event-scoped collections (`sommerfreizeitRooms`, `sommerfreizeitFloors`, `sommerfreizeitOrders`, `sommerfreizeitUsers`) use `admin.hidden: () => process.env.NODE_ENV === 'production'` — keep it.
- Rich text: render with `<RichText data={…}>` (`src/components/utils/RichText/index.tsx`); converters are the Payload defaults with an empty `blocks` map — no custom Lexical blocks exist. If you add custom nodes/blocks, register converters there; prose styling lives in `.payload-richtext` (`src/styles/globals.css`, `typeset.css`).
- Sommerfreizeit landing logic: `getSommerfreizeitPage()` (`src/utilities/domain/sommerfreizeitPage.ts`) uses the linked `sommerfreizeitEvents` entry while it runs, otherwise falls back to the universal `sommerfreizeitSettings` content with `nextYear`.

## Jobs

- Tasks registered in `payload.config.ts` (`jobs.tasks`): `importPretixCustomers`, `importPretixOrders`, `syncPretixStatus`, `sendTannenbaumMeldungEmails`, `sendTannenbaumMeldungWhatsapp`, `sendKontaktAdminEmail`, `sendKontaktConfirmationEmail`, `sendMembershipApplicationAdminEmail`, `sendMembershipApplicationConfirmationEmail`.
- Workflows registered in `payload.config.ts` (`jobs.workflows`): `processTannenbaumMeldung`, `processKontakt`, `processMembershipApplication`, `pretixFullImport`.
- `jobs.autoRun` cron runs every minute and polls only the environment's queue (`JOBS_QUEUE` in `src/jobs/queue.ts`; env var `JOBS_QUEUE`, defaults `local` in dev / `default` in prod) — local and hosted servers share the database but never execute each other's jobs. Always pass `queue: JOBS_QUEUE` when queueing; the jobs collection is visible to staff only.
- Job docs and template: `src/jobs/README.md`.

## Integrations

- **Pretix**: `src/utilities/integrations/pretix.ts` (`getPretixConfig`, `buildPretixEndpoint`), types in `src/types/pretixSchema.ts`; ticket widget on `/sommerfreizeit/buchen`; admin list actions `ImportPretixOrders` / `ImportPretixCustomers`; env `NEXT_PUBLIC_PRETIX_URL`, `NEXT_PUBLIC_PRETIX_ORGANIZER` (public) and `PRETIX_API_TOKEN` (server-only).
- **Emails**: React Email templates live in `src/emails/templates/`; previews live in `src/emails/<feature>/<name>.tsx` with a default export + `PreviewProps`. Wrap content in `MailBase` (`src/components/email/Base.tsx`), use absolute URLs (`getServerSideURL()`) and PNG fallbacks for images. Preview: `pnpm email-dev`.
- **Captcha**: `@cap.js/widget` wrapper in `src/components/common/cap-widget.tsx`, verified server-side by `verifyCaptchaToken`; endpoint from `NEXT_PUBLIC_CAPTCHA_URL`.
- **WhatsApp**: `src/utilities/integrations/openwa.ts` (OpenWA gateway, server-only; `OPENWA_API_KEY`, optional `OPENWA_URL`, `OPENWA_SESSION_ID`, `OPENWA_GROUP_ID`).
- **Maps**: `src/components/ui/map.tsx` (mapcn on MapLibre GL, Carto light/dark basemaps, `blank` prop for data layers, worker loaded from unpkg); `src/utilities/integrations/valhalla.ts` walking routes — Server Components only, cached, returns null on failure; `src/utilities/integrations/staticMap.ts` builds signed PNG URLs.
- **Media**: uploads go to Cloudflare R2 via `s3Storage` (`media`; `teambilder` with `teambilder` prefix), not local disk.

## URLs & environment

- **Never read `process.env.NEXT_PUBLIC_SITE_URL` directly on the server** — `NEXT_PUBLIC_*` is inlined at build time. Use `getServerSideURL()` (`src/utilities/core/getURL.ts`): reads `SITE_URL` at runtime, normalizes to an origin, warns once and falls back to `http://localhost:3000` in production when missing. `getClientSideURL()` in client code. (This is the fix for emails/metadata pointing at `http://localhost:3000`.)
- All env vars are documented in [README.md](README.md). Server-only secrets: `DATABASE_URI`, `PAYLOAD_SECRET`, `BETTER_AUTH_SECRET`, `SMTP_*`, `S3_*`, `PRETIX_API_TOKEN`, `OPENWA_API_KEY`, `STATIC_MAP_SECRET`.

## Frontend

- Server Components by default; `'use client'` only on interactive leaves. Next 16 request APIs are async: `await params`, `await searchParams`, `await cookies()`, `await headers()`.
- UI: shadcn-style components in `src/components/ui/` (Base UI); add components with the shadcn CLI/MCP (`components.json` registries: `@reui`, `@mapcn`, `@magicui`, `@aceternity`, `@shadix-ui`, `@react-bits`). Use `cn()` from `@/lib/utils`; icons from `lucide-react`.
- Styling: Tailwind 4 CSS-first; tokens in `src/styles/theme.css` imported by `globals.css`; dark mode covers `.dark` and Payload's `[data-theme=dark]` via `@custom-variant dark`; admin overrides in `payloadStyles.css`; fonts Geist / Geist Mono / Caveat from `(website)/layout.tsx`.
- Forms: react-hook-form + zod; schemas colocated (`schema.ts`) or under `src/utilities/validation/`; shadcn `form.tsx` fields; sonner toasts (`<Toaster id="form" />`); dates via `formatDateLocale` (`src/components/common/formatDateLocale.ts`).
- Copy is German (labels, errors, aria, emails); format dates/numbers for `de`.

## Gotchas

- Generated files — never edit: `src/payload-types.ts`, `src/app/(payload)/layout.tsx`, `src/app/(payload)/admin/importMap.js`, `src/app/(payload)/admin/[[...segments]]/page.tsx`, `src/app/(payload)/api/**`.
- Imports: use `@/*` and `@payload-config`; no `../../` cross-boundary relative imports (`payload.config.ts` schema imports are the exception).
- Deploy: Coolify/Railpack with `output: 'standalone'` — don't add Docker/Vercel/Netlify files.
- Local-only, gitignored: `.agents/skills/` (fallow, mapcn, payload, payload-doctor, shadcn), `.claude/`, `.qwen/`, `.vscode/`, `strix_runs/` (pentest reports). Don't assume they exist; if `payload-doctor` is available, run it after changing Payload access control, hooks or endpoints.
- Don't remove or edit the two Next.js blocks at the top of this file — `next dev` re-adds them.
