# Architecture and Product Decisions

Record each decision with date, status, context, alternatives, rationale, consequences, and approver.

Statuses: **Accepted**, **Proposed**, **Pending**, **Rejected**, **Superseded**.

## D-001 — Modular monolith
- Status: **Accepted** (2026-12-11, owner authorized implementation).
- Decision: One Next.js application with domain modules; no microservices.
- Rationale: One developer should be able to build and operate the initial release economically.
- Consequence: Separate domain modules within one application; split services only when evidence justifies it.

## D-002 — French-first, Arabic-ready
- Status: **Accepted** product requirement.
- Decision: French is the initial UI language; centralize translations and prepare RTL layouts.
- Consequence: `next-intl` with `fr` (default) and `ar`; `dir="rtl"` on the Arabic layout. Translation completeness is a later milestone.

## D-003 — Private-by-default file storage
- Status: **Accepted** security requirement.
- Decision: Store documents privately and authorize access through the application or short-lived signed URLs.
- Consequence: Public resource metadata and file-download permission are separate concerns. Bucket stays private; no `r2.dev` access in production.

## D-004 — Technology stack
- Status: **Superseded** by D-005.
- Previous: no framework, database, hosting, auth, or storage provider approved.

## D-005 — Selected stack and hosting
- Status: **Accepted** (2026-12-11, owner instructed implementation to start).
- Decision:
  - Next.js 16 App Router, React 19, TypeScript strict.
  - Tailwind CSS v4 and next-intl.
  - PostgreSQL on Neon, Drizzle ORM and committed SQL migrations.
  - Better Auth with database sessions.
  - Cloudflare R2 private bucket via presigned URLs (AWS SDK when uploads are built).
  - Resend behind an email adapter (not configured yet).
  - Cloudflare Workers Paid ($5/mo) for production, because the service charges for storage and therefore cannot rely on Vercel Hobby.
  - Vitest for unit tests; Playwright for E2E later.
- Alternatives: Vercel Pro ($20/mo), Supabase all-in-one (rejected: 1 GB storage and pause after one week of inactivity), D1 (rejected: SQLite and 500 MB free).
- Consequences: The OpenNext/Cloudflare adapter is added at deploy time; Windows builds may need WSL or Linux CI. The application stays portable through standard Next.js, PostgreSQL, and S3 APIs.

## D-006 — Storage quota and paid increases
- Status: **Accepted** (2026-12-11, explicit owner instruction).
- Decision: Each formateur gets **150 MB free** (157,286,400 bytes) across all files. Higher quotas are paid because additional hosting has a cost. The interface displays a French notice when the quota is reached; it explains that hosting more files requires payment to cover hosting costs.
- Rationale: Keeps the free tier bounded while allowing growth; storage is the main variable cost.
- Consequence: Quota is enforced server-side before an upload session and again on confirmation. `teacher_profiles.storage_quota_bytes` is the grant; `storage_grants` records increases. No payment provider is selected yet, so increases are manual and no prices are shown.

## D-007 — Payment provider and prices
- Status: **Pending**.
- Decision needed: provider, prices per additional quota, invoicing, VAT, refunds, and whether payment is monthly or one-off.
- Constraint: Stripe availability for Moroccan entities must be verified; a merchant-of-record may be required.
- Current behavior: no checkout, no payment data collected, admin-granted quota only.

## D-008 — Download policy
- Status: **Proposed** (working default for Phase 2: login required).
- Decision needed: visitors may browse metadata; downloading requires a verified account. Short-lived presigned URLs and per-user limits apply.
- Rationale: enables accounting, abuse control, and a fair contribution model.

## D-009 — Publication policy
- Status: **Proposed** (implemented state machine allows immediate publication by the author, with post-moderation).
- Decision needed: immediate publication after email verification and file validation, or review before publication.
- Current behavior: `draft → published` is allowed for the author; moderators can reject, quarantine, and restore.

## D-010 — Upload limits and formats
- Status: **Proposed** (owner approved 150 MB quota; per-file limit not explicitly confirmed).
- Decision: 25 MB per file; PDF, DOCX, PPTX, XLSX, ODT, ODS, JPEG, PNG. No `.doc`, archives, macros, or executables.

## D-011 — Teacher identity verification
- Status: **Pending**.
- Current behavior: self-declared formateur with a verified email (verification delivery not configured yet). The platform must not claim OFPPT affiliation or verified employment.

## Pending product decisions
- Payment provider, prices, invoicing, and refund terms (D-007).
- Download policy: login mandatory? (D-008).
- Publication: immediate or pre-moderated? (D-009).
- Per-file size and final format allowlist (D-010).
- Teacher identity verification (D-011).
- Which profile fields are public and optional?
- Copyright takedown workflow and response times.
- Analytics and audit retention periods.
- Arabic translation milestone and RTL review.
- Domain name and Moroccan legal/privacy review (Law 09-08/CNDP).
