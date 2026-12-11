# Technical Proposal — OFPPT Teachers Resource Marketplace

**Status: ACCEPTED FOR IMPLEMENTATION on 2026-12-11 (see the update below). Phase 1 foundation exists; later phases do not.**
**Prepared: 2026-12-11.**

> **Update 2026-12-11:** the owner authorized implementation and set a **150 MB free quota per formateur with paid increases** for hosting costs. Decisions are recorded in `DECISIONS.md`; Phase 1 foundation code exists. Items A8/A9 (download and publication policy) are still working defaults pending explicit confirmation. This document remains the rationale record, not the live architecture status — see `ARCHITECTURE.md`.

This document answers Section 23 of `PROJECT_SPEC.md`. It is based on:

- A full read of `PROJECT_SPEC.md`, `AGENTS.md`, and every file in the repository.
- A direct inspection of the repository: **documentation only, no application code, no commits beyond `fef3a7c start` at the time of writing**.
- Current official provider documentation read on 2026-12-11 (North American / EU pricing pages; quotas can change).

Where a statement is an assumption, is labelled **[assumption]**; where it could not be verified from official documentation, it is labelled **[unverified]**. Verified facts include the source URL and date.

---

## 1. Repository and requirements audit

### 1.1 What exists

| Item | State |
|---|---|
| `PROJECT_SPEC.md` | Complete product/engineering brief (1,362 lines) |
| `AGENTS.md` | Permanent agent rules |
| `ARCHITECTURE.md` | Direction only; explicitly says stack not approved |
| `DECISIONS.md` | D-001/D-002/D-003 recorded, D-004 pending; product decisions open |
| `TODO.md` | Phase 0 unchecked |
| `SECURITY.md`, `TESTING.md`, `README.md`, `CHANGELOG.md` | Requirements/process only |
| `.env.example` | Placeholders, no provider committed |
| Code, tests, migrations, dependencies | **None** |

There is no working code to preserve or migrate. This proposal therefore defines the initial architecture from zero, while respecting the documents above.

### 1.2 Contradictions and gaps found in the brief

These must be resolved before or during Phase 1; recommendations are in Section 18.

1. **Download policy is explicitly undecided** (§6, §22) yet it drives authorization, rate limiting, analytics, and abuse handling.
2. **Publication policy is undecided**: §7 requires `Draft / Pending review / Published / Rejected / Archived / Quarantined`, while §10 and §22 describe teachers publishing directly. Auto-publish vs pre-moderation must be chosen.
3. **DOC support is conditional** ("only if safe processing is available"). Since the platform will not parse documents in the MVP, legacy `.doc` should be refused.
4. **Duplicate detection says "use file checksums"** but direct-to-object-storage uploads mean the server must obtain the checksum another way (Section 8.3).
5. **"PostgreSQL when practical" vs Cloudflare D1**: D1 is SQLite with a 500 MB free database cap and a 10 GB hard per-database cap; PostgreSQL is preferred by the brief and is available free without inactivity pausing (Neon).
6. **Free-tier reality**: Supabase Free pauses a project after one week without activity and caps storage at 1 GB; the spec warns against exactly this class of limit.
7. **"Email verification where applicable"** and "teacher verification" are undefined. There is no authoritative OFPPT identity source available to this project, so teacher status cannot be truly verified.
8. **Role model ambiguity**: a moderator may also be a teacher. A single `role` column means an admin cannot also own resources. A minimal solution is proposed in Section 7.3.
9. **Analytics vs privacy**: per-user download history conflicts with §13's "avoid retaining identifiable download histories". Aggregation and retention must be defined.
10. **Spec expects notifications and comments/ratings (later)**: the MVP schema should not force a rewrite when they arrive.

### 1.3 Non-negotiables taken from the brief

- Modular monolith, one developer, no dedicated DevOps.
- PostgreSQL preferred; private-by-default object storage; authorized downloads.
- Server-side authorization and ownership checks; audit trail for privileged actions.
- French-first UI, Arabic-ready (RTL) without a rewrite.
- Free-tier-first with documented limits and a migration path.
- Tests for business rules and security, not just rendering.

---

## 2. Verified free-tier facts (2026-12-11)

All figures below were read from the providers' official pages on 2026-12-11. They are the basis for the recommendation and must be re-checked before production launch.

| Provider / plan | Verified included limits | Notable constraints | Source |
|---|---|---|---|
| **Vercel Hobby** | $0; 1M CDN requests/mo; 100 GB fast data transfer; 1M function invocations; 4 active CPU-hours; 360 GB-hrs provisioned memory; 300 s function max duration; 100 deployments/day; 1 h runtime logs | Hobby is a hard-capped tier. Exceeding included usage can **pause the team**, and a paused team does not resume automatically; usually a 30-day wait. Commercial-use eligibility for a public service is **not stated on the plan page [unverified]**. | vercel.com/pricing, vercel.com/docs/plans/hobby, vercel.com/docs/limits/fair-use-guidelines |
| **Cloudflare Workers Free** | 100,000 requests/day; **10 ms CPU per invocation**; 128 MB memory; static asset requests free/unlimited | 10 ms CPU is too small for reliable Next.js server rendering. Daily cap resets 00:00 UTC. | developers.cloudflare.com/workers/platform/limits, developers.cloudflare.com/workers/platform/pricing |
| **Cloudflare Workers Paid** | $5/mo minimum; 10M requests/mo included (+$0.30/M); 30M CPU-ms/mo (+$0.02/M); 5 min max CPU per invocation; no egress charges; spend limits available | Flat $5 floor even at zero traffic. Worker bundle limits apply; OpenNext's documented limits may lag the current Workers limits page — verify before committing to Architecture B. | developers.cloudflare.com/workers/platform/pricing |
| **Cloudflare R2 Free** | 10 GB-month storage; 1M Class A ops/mo; 10M Class B ops/mo; **egress free**; 5 TiB max object; private buckets; presigned GET/PUT/DELETE supported (1 s–7 days); no `POST` form uploads | No bucket versioning (`PutBucketVersioning` unimplemented, so no object versioning). SHA-256 checksums only as `COMPOSITE`, not full-object; `Content-MD5` is supported on PUT. Free tier applies to Standard storage only. Standard price rises to $0.0185/GB-mo on 2027-01-01. | developers.cloudflare.com/r2/pricing, /r2/platform/limits, /r2/api/s3/api, /r2/api/s3/presigned-urls |
| **Neon Free** | $0 and permanent (not a trial); 100 projects; 100 CU-hours **per project**/month; 1 GB Postgres storage per project (20 GB/account); 5 GB egress per project; scale-to-zero after 5 min, **no inactivity pause/restore step**; 10 branches/project; 6 h instant-restore history (1 GB limit); 1 manual snapshot; 60k MAU auth included | Writes **blocked** when the 1 GB project storage cap is hit; compute suspends when 100 CU-hours or 5 GB egress is exhausted until next period. No automatic daily backups on Free. | neon.com/pricing (page dated 2026-12-08) |
| **Supabase Free** | $0; 500 MB database; 1 GB file storage; 5 GB egress; 50,000 MAU; 2 projects; 50 MB max upload | **Projects pause after 1 week of inactivity**; no automatic backups; free plan has no daily backups. | supabase.com/pricing |
| **Cloudflare D1 Free** | 5 GB total storage; 5M rows read/day; 100k rows written/day; 500 MB max database size; 7-day Time Travel | SQLite semantics; 10 GB hard cap per database even on paid; single-threaded per database. | developers.cloudflare.com/d1/platform/limits, /workers/platform/pricing |
| **Resend Free** | 3,000 emails/mo, **100/day**, 3 domains, 30-day log retention, DKIM/SPF/DMARC | Daily cap is the real limit for bursts. | resend.com/pricing |
| **GitHub Actions** | Free for standard runners on **public** repos; private repos get $12 included compute/mo (~2,000 Linux minutes); 500 MB artifacts | Keep the repo public or keep CI lean. | docs.github.com/en/billing/concepts/product-billing/github-actions |
| **Neon + Cloudflare Hyperdrive** | Hyperdrive included on Workers Free: 100,000 DB queries/day; paid: unlimited | Only relevant to the Cloudflare hosting option. | developers.cloudflare.com/workers/platform/pricing |
| **OpenNext Cloudflare adapter** | Supports Next.js 16 and latest 15; Node.js runtime; Windows full support **not guaranteed** (WSL or Linux CI recommended) | Adds a build adapter between Next.js and Workers. | opennext.js.org/cloudflare |

---

## 3. Hosting architecture comparison

Three viable architectures were compared against the brief's criteria. All three keep the application portable: the database and files are external services, and the app uses standard Next.js.

The platform now sells additional storage quota (Section 10.1). That makes it a commercial service, so a free hosting tier whose terms restrict commercial use is no longer an acceptable primary. Architecture B is recommended for that reason; Architecture A is retained as the zero-cost development/preview option.

### Architecture A — Vercel Hobby + Neon Postgres + Cloudflare R2 (development/preview only)

```mermaid
flowchart LR
  U[Browser] -->|HTTPS| V[Vercel: Next.js + CDN]
  V -->|SQL/TLS, pooled| N[(Neon Postgres)]
  V -->|presign / HEAD| R[(Cloudflare R2<br/>private, egress-free)]
  U -->|presigned PUT/GET| R
  V -->|verification / reset| E[Resend]
  G[GitHub Actions] -->|pg_dump nightly| R
  G -->|migrate + deploy| V
```

- **Cost:** $0/month. Only the domain is a recurring cost.
- **Why:** zero servers, native Next.js (no adapter), preview deployments, instant rollback, best DX on Windows, external DB/storage so moving hosts later is a deployment change rather than a rewrite.
- **Main risk:** Hobby usage caps can pause the project, and selling storage makes this a commercial service, which is not an appropriate use of a free personal tier [commercial-use wording on the current plan page was not confirmed]. Use it for local/preview work; choose a paid plan for production.

### Architecture B — Cloudflare Workers Paid + Neon + R2 **(recommended)**

- **Cost:** $5/month minimum (Workers Paid) + domain.
- **Why:** predictable flat cost, 10M requests + 30M CPU-ms included, hard spend limits, no account-pause mechanism like Hobby, one vendor for compute/static files/object storage, free egress. A paid plan is permitted for commercial use.
- **Trade-offs:** `@opennextjs/cloudflare` adapter; Windows support not guaranteed; Free-plan CPU limits (10 ms) rule out reliable Next.js SSR, so the $5 Paid plan is required; adapter/bundle-size constraints; split observability between Cloudflare and the app; slightly more operational knowledge.
- **When to choose:** the default once the service accepts payments, and whenever the site must not be paused by a free-tier cap.

**Alternative paid host:** Vercel Pro at $20/mo, if native Next.js DX matters more than the $15/mo difference.

### Architecture C — Supabase (DB + Auth + Storage) + Vercel

- **Cost:** $0.
- **Why not primary:** 500 MB DB, **1 GB storage**, 5 GB egress, and **pause after one week of inactivity**. A document marketplace will exceed 1 GB quickly, and a low-traffic community site will be paused. Migration to Pro is $25/mo. Retained only as a rejected option.

### Comparison matrix

| Criterion | A: Vercel + Neon + R2 | B: Workers Paid + Neon + R2 | C: Supabase all-in-one |
|---|---|---|---|
| Initial cost | $0 | $5/mo | $0 |
| Commercial/hosting policy risk | ❌ Not for commercial production | ✅ Paid terms | ✅ |
| Relational DB | ✅ PostgreSQL (Neon) | ✅ PostgreSQL (Neon) | ✅ PostgreSQL |
| DB inactivity pause | ✅ None (scale-to-zero only) | ✅ None | ❌ Pauses after 7 days |
| Document storage | ✅ 10 GB free, egress free | ✅ 10 GB free, egress free | ❌ 1 GB free |
| Free egress for downloads | ✅ R2 direct | ✅ R2 direct | ❌ 5 GB/mo |
| Single developer ops burden | ✅ Lowest | ⚠️ Moderate (adapter, Wrangler) | ✅ Low |
| Windows development | ✅ Native | ⚠️ WSL/Linux CI recommended | ✅ Native |
| Portability | ✅ High | ✅ High | ⚠️ Auth/storage coupled |
| Failure/limit behavior | ❌ Project can pause | ✅ Spend-limited, stays up | ❌ Project pauses |
| Recommended for launch | ❌ Preview/dev only | ✅ | ❌ |

### Rejected options

| Option | Reason |
|---|---|
| Cloudflare D1 as primary DB | SQLite; 500 MB free, 10 GB hard cap; brief prefers PostgreSQL; no advantage over Neon here. |
| Render Free | 512 MB web service and 256 MB free Postgres; small DB; free compute is a prototype tier. No advantage over A/B. |
| Self-hosted VPS (Oracle/other "always free") | Requires patching, backups, monitoring, TLS, and incident response — violates "no dedicated DevOps". |
| Direct file storage in Postgres | Violates §8 (files separate from DB) and is expensive on a 1 GB database. |
| Elasticsearch/Meilisearch | Unnecessary at MVP scale; Postgres FTS covers the requirement and stays modular. |

---

## 4. Recommended technology stack

| Layer | Choice | Justification |
|---|---|---|
| Language | **TypeScript, `strict`** | Required by brief; shared types across UI, validation, and data. |
| Framework | **Next.js 16 (App Router) + React 19** | Mature, SSR/SSG for SEO (critical for a catalogue), server actions/route handlers for server-side authorization, file-based routing, huge ecosystem. Avoids building a separate API + SPA. |
| Runtime | **Node.js 24 LTS** (or the LTS version supported by the host) | Required for AWS SDK, Drizzle, Better Auth; avoids Edge-runtime API restrictions. |
| Styling / UI | **Tailwind CSS v4 + shadcn/ui (Radix primitives)** | Accessible primitives, no runtime lock-in, components are source files we own. French-first design tokens. |
| i18n | **next-intl** | App Router support, message catalogues, locale-aware formatting; Arabic/RTL added by adding a locale + messages, not by rewriting. |
| Database | **PostgreSQL on Neon** (provider-supported major version) | Relational integrity, constraints, transactions, FTS, `pg_trgm`, managed backups-friendly `pg_dump`, no inactivity pause. |
| Data access | **Drizzle ORM + drizzle-kit migrations** | Type-safe, SQL-first, lightweight, works with `postgres.js`; generated SQL migrations are reviewable and run in CI. No hidden N+1 magic. |
| DB driver | **`postgres.js`** through Neon's pooled endpoint | Interactive transactions needed for state transitions/counters; pooler prevents connection exhaustion on serverless. |
| Auth | **Better Auth** (self-hosted library, Drizzle adapter) | Maintained TypeScript auth framework; email/password, verification, reset, DB sessions, rate limiting, plugins for roles/admin; no per-MAU pricing; data stays in our Postgres. No hand-written cryptography. |
| Object storage | **Cloudflare R2**, private bucket, presigned URLs | 10 GB free, free egress, S3-compatible (portable), private by default, short-lived object-scoped URLs. |
| Storage SDK | **AWS SDK v3 (`@aws-sdk/client-s3`, `s3-request-presigner`)** server-only | Standard S3 API, no Cloudflare-specific client lock-in; swap to S3/MinIO by config. |
| Email | **Resend** behind an `EmailProvider` interface; console adapter in development | 3,000/mo free, simple API, DKIM/SPF/DMARC. Interface allows switching to SMTP/SES later. |
| Validation | **Zod** schemas in a shared `validation` layer | One schema per input, used by server actions/route handlers; never trust client values. |
| Search | **PostgreSQL full-text search** (`tsvector`, GIN, `unaccent`, `pg_trgm`) | Meets §9, indexed and paginated; no extra service; replaceable behind a `SearchService`. |
| Tests | **Vitest** (unit/integration) + **Playwright** (E2E) + **Testing Library** | Fast unit tests for pure rules; integration against real Postgres; E2E for critical journeys. |
| CI/CD | **GitHub Actions** + Cloudflare Git integration (`wrangler deploy`) | Lint, typecheck, tests, build, migration check, deploy only on green. |
| Hosting | **Cloudflare Workers Paid** ($5/mo) | Commercial use, predictable limits, no pause. See Section 3. |
| Monitoring | Cloudflare Workers logs + structured JSON logs; **Sentry Free [optional]** | Error visibility without PII; Sentry added only if its free quota and data policy are accepted. |

**Dependency policy:** every added package must be justified in the PR (maintenance, license, size, security). Planned production dependencies are limited to: `next`, `react`, `tailwindcss`, `next-intl`, `drizzle-orm`, `postgres`, `better-auth`, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `zod`, plus dev tooling (`drizzle-kit`, `vitest`, `playwright`, `eslint`, `prettier`). No UI kit runtime, no state library, no ORM beyond Drizzle.

---

## 5. Estimated initial infrastructure cost

| Item | Monthly | Annual |
|---|---|---|
| Cloudflare Workers Paid | $5 | $60 |
| Neon Free (Postgres) | $0 | $0 |
| Cloudflare R2 Free (≤10 GB) | $0 | $0 |
| Resend Free (≤100/day) | $0 | $0 |
| GitHub Actions (public repo) | $0 | $0 |
| Domain name | — | **~$10–40/yr [assumption; depends on TLD/registrar]** |
| **Total infrastructure** | **$5** | **~$70–100** |

Paid storage quota revenue is not modelled here. Payment-provider fees (not yet selected) will apply per transaction, and hosting costs rise only when R2 passes 10 GB.

**Zero-cost development/preview:** Vercel Hobby (not for production, since the service is commercial).

### Cost triggers and thresholds

| Trigger | Effect | Planned response |
|---|---|---|
| R2 > 10 GB stored | $0.0185/GB-month (from 2027-01-01) | Warn at 8 GB; dedupe, per-user quota, archive stale accounts; cost at 20 GB ≈ $0.19/mo — acceptable |
| R2 > 1M Class A or 10M Class B ops/mo | $4.50/M writes; $0.36/M reads | Downloads are Class B; 10M downloads/mo is far beyond MVP |
| Neon > 1 GB per project | Writes blocked on Free | Metadata only; warn at 700 MB; upgrade to Launch (pay-as-you-go, typical small DB ≈$15/mo) |
| Neon > 100 CU-hours/project/mo | Compute suspended until next period | Scale-to-zero is on; monitor; upgrade when sustained traffic begins |
| Workers paid usage above included limits | $0.30/M requests, $0.02/M CPU-ms | Spend limit configured; MVP traffic is far below 10M requests/mo |
| Resend > 100 emails/day | Sending stops on Free | Email verification/reset only; 100/day is sufficient; Pro $20/mo if needed |
| Domain renewal | ~$10–40/yr | Budget item |

The $5 Workers Paid floor is the only unavoidable infrastructure cost. Paid storage revenue is intended to cover it; the price of higher quota is a business decision, not an engineering constraint.

---

## 6. Free-tier limitations and risk register

| # | Risk | Probability | Impact | Mitigation |
|---|---|---|---|---|
| R1 | Free-tier caps pause the project | Low on Workers Paid | Site unavailable | Paid plan has no pause mechanism; spend limit + monitors |
| R3 | Neon 1 GB storage cap blocks writes | Low (metadata only) | Uploads stop | Monitor at 700 MB; archive/delete old drafts; upgrade to Launch |
| R4 | Neon Free has **no automatic backups** (6 h restore history, 1 manual snapshot) | Medium | Data loss | Nightly encrypted `pg_dump` to R2; monthly restore drill (Section 13) |
| R5 | R2 10 GB free storage exhausted | Medium over time | Uploads fail | SHA-256 duplicate detection, 150 MB free quota per formateur, 25 MB file cap, paid quota upgrade, warn at 8 GB |
| R6 | No malware scanning in the MVP | High (risk exists) | Malware distributed to teachers | Document limitation; no execution/preview of uploads; publish only after validation/review; quarantine + takedown; add isolated ClamAV worker when budget allows |
| R7 | No document preview/thumbnail (parsing is unsafe/expensive) | High | Lower UX than commercial sites | Show metadata + file icon; add isolated preview service later |
| R8 | Email deliverability (new domain, 100/day) | Medium | Users don't receive verification | SPF/DKIM/DMARC; transactional-only; clear resend flow; monitor bounces |
| R9 | Copyright / personal-data complaints | Medium | Legal exposure, takedown obligations | Mandatory sharing-permission declaration, report workflow, 72 h quarantine SLA, public contact page, retention policy |
| R10 | Single-region DB latency from Morocco | Medium | Slower pages | Choose EU region (Frankfurt/Paris) closest to users; cache public taxonomy/resources; index queries |
| R11 | OpenNext/Windows friction (only if Architecture B) | Medium | Developer time | Develop with standard Next.js, build/deploy in Linux CI or WSL |
| R12 | Free-tier terms change | Certain over time | Cost/architecture churn | Re-verify quotas before launch and quarterly; provider interfaces isolate storage/email; standard S3/Postgres/Next.js |
| R13 | Download abuse / hotlinking | Medium | Storage ops, quota burn | Login-required downloads (recommended), short-lived presigned URLs, per-user/day download limits, rate limiting |
| R14 | Duplicate/low-quality content | High | Cluttered catalogue | Checksum warnings, required metadata, report flow, moderator merge/archive |
| R15 | Team account compromise | Low | Data loss/moderation abuse | Strong passwords, session revocation, role checks, audit logs, admin 2FA (phase 2 of auth hardening) |

---

## 7. Application architecture

### 7.1 Shape

Modular monolith: one Next.js application, one Postgres database, one private R2 bucket, one email provider. Modules are folders with a service layer; the UI never queries the database directly.

```mermaid
flowchart TB
  subgraph Presentation
    UI[React Server Components<br/>+ Client Components]
    ACT[Server Actions / Route Handlers<br/>thin controllers]
  end
  subgraph Domain
    AUTH[auth module]
    PROF[profiles module]
    RES[resources module]
    TAX[taxonomy module]
    SRCH[search module]
    MOD[moderation module]
    ADM[admin module]
    BM[bookmarks module]
  end
  subgraph Infrastructure
    DB[(Drizzle + Postgres)]
    STO[ObjectStorage adapter<br/>R2 / S3]
    MAIL[EmailProvider adapter<br/>Resend / console]
    LOG[structured logger]
  end
  UI --> ACT --> AUTH & PROF & RES & TAX & SRCH & MOD & ADM & BM
  AUTH & PROF & RES & TAX & SRCH & MOD & ADM & BM --> DB
  RES --> STO
  AUTH --> MAIL
  ACT --> LOG
```

Rules:

- **Server Components** read via module services; **Server Actions** and **Route Handlers** perform writes and call services. No business logic in components.
- **Authorization is enforced inside services**, not only in layouts or middleware. Every mutation resolves the actor from the session and verifies ownership/role in SQL (`WHERE author_id = $actor`) or in a guard.
- **Validation at every boundary** with Zod; services accept typed, validated input.
- **Errors** use a small typed result (`{ ok: true } | { ok: false, code, message }`) and a central error mapper; internal details are logged, never returned.
- **Transactions** for state transitions, file finalization, counters, and moderation actions.
- **Bounded queries**: no unbounded `SELECT`; every list is paginated with a max page size.
- **Provider adapters** only where a real migration exists: storage and email. Database access is already portable through Drizzle + Postgres; no repository abstraction over an ORM. Auth is an in-process library, not a provider API.

### 7.2 Proposed source layout

```
src/
  app/                     # routes, layouts, pages, server actions, route handlers
    (public)/              # home, catalogue, resource detail, auth pages
    (teacher)/dashboard/   # publications, bookmarks, profile
    (admin)/admin/         # users, taxonomy, moderation, settings
    api/                   # uploads, downloads, auth handler, webhooks
  modules/
    auth/                  # session helpers, guards, role checks
    profiles/
    resources/             # create/update/status transitions/validation
    taxonomy/
    search/
    bookmarks/
    moderation/
    admin/
    notifications/
  db/
    schema/                # Drizzle tables by module
    migrations/            # generated SQL, reviewed and committed
    client.ts
  lib/
    env.ts                 # typed environment validation (fail fast)
    errors.ts
    logger.ts
    rate-limit.ts
    i18n.ts
  components/
    ui/                    # shadcn-derived primitives
    domain/                # ResourceCard, StatusBadge, TagPicker...
  messages/fr.json, ar.json
tests/
  unit/ integration/ e2e/
```

### 7.3 Roles

Minimal model that supports the brief without a full RBAC engine:

- `users.role` enum: `teacher` (default), `moderator`, `admin`.
- Admin inherits moderator and teacher capabilities.
- Ownership is **always** checked in addition to role (`resource.author_id === actor.id`) for teacher operations.
- If multi-role users become necessary (a moderator who publishes), add `user_roles` later. The guard API (`requireRole`) hides the storage detail, so this is not a rewrite.

### 7.4 Request flows

- **Public read:** page (RSC) → `search`/`resources` service → Postgres. Only `published` rows are visible outside the dashboard.
- **Teacher write:** form → server action → Zod → `requireUser` → service → transaction → audit entry (if privileged) → `revalidatePath`/tag.
- **Upload:** server action creates upload session → browser PUTs to R2 → confirm action validates object, computes SHA-256, finalizes file row (Section 8).
- **Download:** route handler authorizes → records event/counter → issues 302 to a 60 s presigned GET. File bytes never pass through the app.
- **Moderation:** report → moderator action → transaction updates resource status + writes `moderation_actions` + `audit_logs` → cache invalidation.

---

## 8. Data model

### 8.1 Entity relationships

```mermaid
erDiagram
  users ||--o| teacher_profiles : has
  users ||--o{ sessions : owns
  users ||--o{ resources : authors
  users ||--o{ bookmarks : saves
  users ||--o{ reports : files
  users ||--o{ upload_sessions : starts
  users ||--o{ audit_logs : acts
  users ||--o{ notifications : receives

  disciplines ||--o{ specialties : contains
  disciplines ||--o{ modules : groups
  specialties ||--o{ modules : contains
  disciplines ||--o{ resources : classifies
  specialties ||--o{ resources : classifies
  modules ||--o{ resources : classifies
  levels ||--o{ resources : classifies
  resource_types ||--o{ resources : types
  languages ||--o{ resources : language

  resources ||--o{ resource_files : has
  resources ||--o{ resource_tags : tagged
  tags ||--o{ resource_tags : labels
  resources ||--o{ resource_relationships : links
  resources ||--o{ download_events : downloads
  resources ||--o{ reports : reported
  reports ||--o{ moderation_actions : resolution
  resource_files ||--o| upload_sessions : finalizes
```

### 8.2 Tables

Auth tables (`users`, `sessions`, `accounts`, `verifications`) follow Better Auth's schema and are created by our migrations.

| Table | Key columns | Constraints / notes |
|---|---|---|
| `users` | `id uuid pk`, `email citext unique`, `email_verified_at`, `name`, `role`, `banned_at`, `created_at`, `updated_at`, `deleted_at` | Email never exposed publicly; soft delete + anonymization after retention period |
| `sessions` | `id`, `user_id fk`, `token hash unique`, `expires_at`, `ip_hash`, `user_agent` | DB-backed, revocable; purge expired |
| `accounts` | `user_id`, `provider_id`, `password_hash` (for credential provider) | Hashing done by Better Auth; never hand-rolled |
| `verifications` | `identifier`, `token hash`, `expires_at` | Email verification and password reset |
| `teacher_profiles` | `user_id pk fk`, `display_name`, `bio`, `specialty_id fk`, `center_name` nullable, `center_public bool default false`, `avatar_key`, `storage_quota_bytes bigint default 157286400`, `storage_used_bytes bigint default 0` | Center hidden unless opted in; no private email. Quota default is 150 MB; usage maintained in the same transaction as file changes and reconcileable from `resource_files` |
| `storage_grants` | `id`, `user_id fk`, `bytes bigint`, `source` (`admin`, `payment`), `payment_reference` null, `starts_at`, `expires_at` null, `created_at` | Append-only. Admin grants audited. Payment provider not yet selected (D11) |
| `disciplines` | `id`, `slug unique`, `name_fr`, `name_ar`, `is_active`, `sort_order` | Admin-managed, no code changes |
| `specialties` | `id`, `discipline_id fk`, `slug` (unique per discipline), names | Same |
| `modules` | `id`, `discipline_id fk`, `specialty_id fk` nullable, `code`, `name_fr`, `name_ar` | Unique `(specialty_id, code)` where specialty not null |
| `levels` | `id`, `slug unique`, names, `sort_order` | e.g. 1ère année, 2ème année |
| `languages` | `code pk` (`fr`, `ar`, `en`), `name_fr`, `name_ar` | Seeded |
| `resource_types` | `id`, `slug unique`, names, `is_active`, `sort_order` | Cours, TD, TP, Examen, Corrigé, Présentation, Support pédagogique, Autre |
| `resources` | `id uuid pk`, `author_id fk`, `title`, `description`, `resource_type_id fk`, `discipline_id fk`, `specialty_id fk` null, `module_id fk` null, `level_id fk` null, `language_code fk`, `training_year smallint` null, `status`, `published_at`, `archived_at`, `download_count bigint default 0`, `search_vector tsvector`, `idempotency_key`, `created_at`, `updated_at`, `deleted_at` | FKs `RESTRICT` for taxonomy (deactivate, don't delete), `CASCADE` for resource-owned rows; `CHECK (status IN (...))`; `CHECK (published_at IS NOT NULL OR status <> 'published')`; unique `(author_id, idempotency_key)` for duplicate-safe retries |
| `resource_files` | `id`, `resource_id fk`, `storage_key unique`, `original_name`, `display_name`, `mime_type`, `size_bytes`, `sha256 char(64)`, `is_current bool`, `created_at`, `deleted_at` | Partial unique `(resource_id) WHERE is_current AND deleted_at IS NULL`; `CHECK (size_bytes > 0)`; `CHECK (sha256 ~ '^[0-9a-f]{64}$')` |
| `upload_sessions` | `id uuid pk`, `user_id fk`, `resource_id fk` null, `storage_key unique`, `expected_size`, `content_type`, `status`, `expires_at`, `created_at` | Enables interrupted uploads, idempotent confirm, orphan cleanup (24 h) |
| `tags` | `id`, `slug unique`, `name_fr`, `name_ar` | Free-form tags moderated later |
| `resource_tags` | `resource_id`, `tag_id` | PK both; `ON DELETE CASCADE` |
| `resource_relationships` | `id`, `resource_id`, `related_resource_id`, `relationship_type` | `CHECK (resource_id <> related_resource_id)`; unique triple; types: `correction_of`, `exercise_of`, `part_of_package`, `related` |
| `bookmarks` | `user_id`, `resource_id`, `created_at` | PK `(user_id, resource_id)` |
| `download_events` | `id bigserial`, `resource_id fk`, `user_id fk` null, `occurred_at`, `dedupe_key` | Unique `(user_id, resource_id, dedupe_key)` where user not null (`dedupe_key = date`); no IP storage; raw retention 90 days |
| `reports` | `id`, `resource_id fk`, `reporter_id fk` null, `reason`, `details`, `status`, `resolved_by`, `resolved_at`, `created_at` | `reason` enum: copyright, personal_data, malware, spam, wrong_metadata, other |
| `moderation_actions` | `id`, `moderator_id fk`, `resource_id` null, `report_id` null, `action`, `notes`, `created_at` | Append-only |
| `audit_logs` | `id`, `actor_id fk` null, `action`, `entity_type`, `entity_id`, `metadata jsonb`, `created_at` | Append-only; actor `SET NULL` on user deletion |
| `notifications` | `id`, `user_id fk`, `type`, `payload jsonb`, `read_at`, `created_at` | Retention 90 days |
| `platform_settings` | `key pk`, `value jsonb`, `updated_by`, `updated_at` | Moderation mode, quotas, maintenance flag |

### 8.3 Resource statuses and valid transitions

Enforced by a pure state-machine function (unit-tested) plus a DB `CHECK` on allowed values.

| From | To | Who |
|---|---|---|
| `draft` | `pending_review` | Author |
| `draft` | `published` | Author, only if auto-publish is enabled |
| `pending_review` | `published` / `rejected` | Moderator/Admin |
| `rejected` | `draft` | Author (edit and resubmit) |
| `published` | `archived` | Author/Admin |
| `published` | `quarantined` | Moderator/Admin |
| `quarantined` | `published` / `archived` | Moderator/Admin |
| `archived` | `draft` | Author/Admin (restore) |

Never accepted from the client: arbitrary `status` values, `published_at`, `author_id`, `download_count`. The service derives them.

### 8.4 Indexes

- `resources (status, published_at DESC)` — catalogue.
- `resources (discipline_id, status)`, `(resource_type_id, status)`, `(level_id, status)`, `(author_id, status, updated_at DESC)`.
- `GIN (search_vector)`; `GIN (title gin_trgm_ops)` for typo-tolerant fallback.
- `resource_files (sha256)`; `resource_relationships (related_resource_id)`.
- `download_events (resource_id, occurred_at DESC)`; `audit_logs (created_at DESC)`; `reports (status, created_at)`.
- Partial index on `resources (author_id)` where `status = 'published'` if needed for profiles.

### 8.5 Integrity rules

- Foreign keys on every relationship; `ON DELETE RESTRICT` for taxonomy referenced by resources (deactivate instead), `CASCADE` for join tables.
- Transactions for: status transition + audit, file finalization, download counter + event, moderation action + report resolution.
- Soft delete for resources, files, users; no hard delete before retention expires. **Never delete the original file before the replacement upload is confirmed** (two-phase: upload new → confirm → mark old `is_current = false` → delete old object after 30 days).
- Migration policy: forward-only generated SQL migrations, reviewed in PR; destructive changes require an explicit backup step and a two-release migration (add → backfill → switch → drop).

---

## 9. Authentication and authorization strategy

### 9.1 Authentication

- **Library:** Better Auth with the Drizzle adapter. No custom crypto.
- **Methods:** email + password in the MVP. Email verification required before uploading/publishing. Password reset by single-use token. OAuth (Google) deferred.
- **Passwords:** minimum 10 characters, breached-password check optional (offline list) later; hashing handled by the library (scrypt/Argon2id depending on library default — confirm at implementation and do not lower it).
- **Sessions:** DB-backed, `HttpOnly`, `Secure`, `SameSite=Lax`, `__Host-` prefixed cookie; 7-day rolling idle timeout, 30-day absolute; revocation on password change and role change; "sign out everywhere" action.
- **CSRF:** same-site cookies + Better Auth origin validation + Next.js Server Actions' built-in origin checks; no state-changing GETs.
- **Rate limiting:** Better Auth's built-in limiter backed by the database for login, register, and reset; Cloudflare rate-limiting rules as an outer layer; optional Cloudflare Turnstile on registration if abuse appears.
- **Email verification/reset:** Resend through the `EmailProvider` interface; tokens hashed at rest; 24 h reset TTL, 24 h verification TTL.

### 9.2 Authorization

- Every protected server action/route handler starts with `requireUser()`; privileged ones with `requireRole('moderator' | 'admin')`.
- Ownership is checked in the query (`UPDATE ... WHERE id = $1 AND author_id = $2`) or by loading the row and comparing inside the same transaction — never by trusting a submitted `author_id`.
- Public endpoints return **404** (not 403) for resources that are not visible to the caller, to prevent enumeration.
- Role checks exist in tests for every mutation; frontend hiding is cosmetic only.
- All moderator/admin actions write `audit_logs`; moderation writes `moderation_actions`; the audit table is append-only (no update/delete grants in the app role).

### 9.3 Account lifecycle and privacy

- Registration collects email + display name only; profile fields optional.
- Email addresses are never rendered publicly; contact uses an in-app form later.
- Account deletion: request → 30-day grace → anonymize user row (`email` replaced with a hash, name "Compte supprimé"), keep resources but remove attribution, delete sessions and bookmarks; audit rows keep the actor reference nulled.
- Data export: JSON of profile, resources metadata, bookmarks (no third-party documents).
- Training center is optional and hidden unless `center_public = true`.

---

## 10. File upload and storage strategy

### 10.1 Accepted formats and limits (proposed)

| Format | Extensions | Detection |
|---|---|---|
| PDF | `.pdf` | `%PDF-` magic |
| Word | `.docx` | ZIP magic `PK\x03\x04` + OOXML content types inside |
| PowerPoint | `.pptx` | ZIP + OOXML |
| Excel | `.xlsx` | ZIP + OOXML |
| OpenDocument | `.odt`, `.ods` | ZIP + `mimetype` entry |
| Images | `.jpg/.jpeg`, `.png` | JPEG `FF D8 FF`, PNG `89 50 4E 47` |

- **Maximum file size: 25 MB** (proposed). **No `.doc`**, no archives, no executables, no macros. Extension allowlist + MIME + magic bytes; browser-supplied MIME is never trusted.
- **Free storage quota: 150 MB per formateur account** (157,286,400 bytes), counted across all current files plus pending upload sessions.
- Larger quotas are paid. The storage limit is an account quota, not a per-file limit: a formateur can upload many files until the total reaches 150 MB.
- Global threshold: warn at **8 GB** of 10 GB R2 free storage.

### 10.1a Paid storage quota

| Plan | Included storage | Notes |
|---|---|---|
| Gratuit | 150 MB | Default for every verified formateur |
| Stockage + (paid) | Larger, amount and price **to be set by the owner** | Granted manually by an admin in Phase 1; self-service checkout once a payment provider is chosen |

- `teacher_profiles.storage_quota_bytes` holds the granted quota (default 150 MB). `storage_used_bytes` is computed from `resource_files` and `upload_sessions`, never trusted from the client.
- Enforcement happens server-side when an upload session is created **and** again on confirm. The check and the session insert run in one transaction with a per-user lock so two parallel uploads cannot both pass a nearly-full quota.
- Purchases/grants are appended to `storage_grants` (bytes, source, payment reference, expiry). Admin grants are audit-logged.
- A payment provider is **not selected** (decision D11). Engineering scope for Phase 1 is the quota, the French notice, and the admin grant; checkout is added after the provider and prices are approved.

**French copy (exact strings, to be reviewed before launch):**

- Blocking message when the quota is reached:
  > « Votre espace de stockage gratuit de 150 Mo est atteint. Pour héberger des fichiers supplémentaires, un paiement est nécessaire afin de couvrir les frais d'hébergement. »
- Dashboard usage notice:
  > « Espace utilisé : {used} sur {quota}. Au-delà de votre espace gratuit, l'hébergement de fichiers supplémentaires nécessite un paiement destiné à couvrir les frais d'hébergement. »
- Call to action:
  > « Augmenter mon espace de stockage »

The copy must not imply an OFPPT service or endorsement. Prices, invoices, refunds, and consumer-law wording require owner and legal review.

### 10.2 Upload flow (direct to R2)

1. `POST` create resource draft + upload session. Server generates the storage key: `resources/{authorId}/{resourceId}/{uuid}.{ext}` — never derived from the filename. Returns a **presigned PUT** valid 10 minutes, signed with the expected `Content-Type`.
2. Browser uploads directly to R2 with progress (`XMLHttpRequest`/`fetch` + `PUT`), avoiding serverless request-body limits and buffering.
3. `POST` confirm with the upload session id (idempotent). Server:
   - `HeadObject` → exists, size ≤ 25 MB, content type matches.
   - Range-GET first 4 KB → magic-byte check.
   - Streams the object through SHA-256 (native Node crypto) and compares it with the client-provided hash; stores the verified hash.
   - Marks the file current in a transaction, links it to the resource.
4. Nightly job deletes upload sessions older than 24 h and their orphaned objects.
5. Replacement: upload new file → confirm → old file marked `is_current = false` → old object deleted after 30 days. Never delete first.

Failure handling: expired URL → re-issue; interruption → session resume/restart; mismatch → reject and delete object; duplicate hash → non-blocking warning with a link to the existing resource.

### 10.3 Duplicate detection

- `resource_files.sha256` indexed, not unique (the brief forbids automatic rejection).
- On confirm, if the same hash exists, return `{ duplicateOf: [resourceId...] }`; the author can continue, and moderators can merge/archive later.
- The hash is verified server-side, so a malicious client cannot poison duplicate detection.

### 10.4 Download flow

1. `GET /api/resources/:id/download`.
2. Load resource + current file; authorize against status, role, ownership, and the approved download policy (Section 18.1).
3. In a transaction: insert `download_events` (deduplicated per user/resource/day) and increment `download_count`.
4. Generate a **60-second** presigned GET with `response-content-disposition=attachment; filename="..."` and redirect (`302`). File bytes never transit the application; R2 egress is free.
5. Return 404 for non-visible resources, 429 when rate-limited, 410 for removed objects (and log an integrity alert).

### 10.5 Storage security

- Bucket is **private**; no public bucket, no `r2.dev` access in production.
- R2 API token scoped to the single bucket, object read/write only; stored as server secrets.
- Bucket CORS restricted to the production/preview origins; only `PUT`, `GET`, `HEAD`.
- Object keys are opaque; presigned URLs are bearer tokens, kept short-lived and never logged.
- No parsing, preview rendering, OCR, or macro execution in the app process. No thumbnail generation in the MVP.
- **No malware scanning on the free tier.** Mitigation: nothing is executed; files are served as attachments; publication can require review (Section 18.2); quarantine and takedown exist. This limitation must be stated in `SECURITY.md` and on the upload page.

---

## 11. Search implementation

- **Language configs:** `french` for French, `simple` + `unaccent` for Arabic/French proper nouns. `search_vector` combines weighted vectors (title A, description B).
- **Index:** GIN on `search_vector`; `pg_trgm` GIN on `title` for typo tolerance; btree indexes for all filters.
- **Query:** `websearch_to_tsquery('french', $q)` + `ts_rank` for relevance; if the query yields nothing, fall back to `similarity(title, $q) > 0.2` ordered by similarity. (Arabic normalization is refined when the Arabic UI ships.)
- **Filters (combinable):** discipline, specialty, module, resource type, level, language, author, tag, training year, "has correction" (`EXISTS` relationship), publication date range.
- **Sorting:** newest (`published_at DESC`), recently updated, most downloaded (`download_count DESC, published_at DESC`), relevance (`ts_rank DESC`).
- **Pagination:** page size 24 (max 48), total count; max offset capped (e.g. 1,000) to bound query cost. Cursor pagination can replace offset for "newest" if needed.
- **Visibility:** public search only sees `status = 'published' AND deleted_at IS NULL`; dashboard search is scoped to the author; moderation search is role-scoped.
- **Caching:** taxonomy lists and homepage shelves cached with tags; invalidated on publish/update/archive. Never cache personalized or authorization-sensitive results.
- **Modularity:** `SearchService` interface (`search(params): Promise<Page<ResourceSummary>>`); Postgres implementation now; Meilisearch/Typesense later without touching pages.
- **N+1 avoidance:** one query joins taxonomy labels and aggregate counts; tags loaded in a second batched query only for the current page.

---

## 12. Security architecture

| Threat | Control |
|---|---|
| Broken access control / IDOR | Session-derived actor; ownership in SQL; role guards; 404 for hidden resources; tests per mutation |
| Upload of malicious files | Extension + MIME + magic-byte allowlist; 25 MB cap; private bucket; served as attachment; no execution/parsing; quarantine |
| Path traversal / key guessing | Server-generated opaque keys; no user filenames in keys; presigned URLs scoped to one object |
| Hotlinking / bandwidth abuse | Short-lived presigned URLs; login-required downloads (recommended); per-user daily download limit; rate limits |
| SQL injection | Drizzle parameterized queries only; no string-built SQL from user input; raw SQL reviewed |
| XSS | React escaping; no `dangerouslySetInnerHTML`; descriptions stored/rendered as plain text; strict CSP (no inline script except Next.js nonce where required) |
| CSRF | SameSite cookies, origin validation, no state-changing GET |
| Session theft | HttpOnly/Secure cookies, short idle timeout, revocation, HSTS, no token in URLs or logs |
| Brute force / enumeration | Auth rate limits, generic error messages, uniform timing through the library, optional Turnstile |
| Secret leakage | `.env` ignored; server-only modules; no secrets in client bundles; typed env validation; least-privilege R2 token; separate dev/prod buckets and databases |
| Data exposure | Public profiles omit email/private center; minimal download logs; no PII in errors/logs; audit access restricted |
| Malware distribution | Documented limitation; attachments only; publication review option; report + quarantine workflow |
| Dependency risk | Minimal dependency list; `npm audit`/Dependabot in CI; lockfile committed; licenses reviewed |
| Privilege misuse | Append-only audit log; moderator actions recorded; least privilege; admin role changes audited |
| Denial of wallet | Cloudflare spend limits; Neon quotas; R2 thresholds; rate limits; bounded uploads |

**Headers (production):** `Strict-Transport-Security`, `Content-Security-Policy` (default-src 'self', images from self and R2 only if needed, frame-ancestors 'none'), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` minimal, `X-Frame-Options: DENY`.

**Logging:** structured JSON with request id, actor id (not email), route, status, duration; no tokens, passwords, emails, filenames of private files, or presigned URLs. Errors are mapped to stable user-facing messages (French) with a support code.

**Compliance notes:** Morocco's Law 09-08 (personal data) applies to a platform collecting teacher data; a CNDP declaration/notification may be required — **legal review is an open item**, not legal advice. Publish privacy policy, terms, and a takedown/contact page before launch. Do not imply OFPPT endorsement.

---

## 13. Testing strategy

| Level | Tool | What is tested |
|---|---|---|
| Unit | Vitest | Status machine; permission matrix (role × action × ownership); Zod schemas; file magic-byte detection; checksum/duplicate logic; search param parsing; pagination bounds; error mapping |
| Integration | Vitest + real Postgres (CI service or Neon test branch) | Auth/session behavior; migrations; constraints (FKs, checks, partial unique indexes); transactions (status + audit, counter + event); upload session lifecycle; download authorization; public visibility by status; moderation workflow; rate-limit behavior |
| E2E | Playwright | Teacher: register → verify → upload → publish → edit → stats. Visitor: home → search "Hydraulique" → filter Cours → detail → download. Moderator: report → quarantine → resolve → verify status/audit. Admin: taxonomy create → visible in upload form |
| Security | Vitest/Playwright | Teacher A cannot edit/delete B's resource; unpublished resources absent from API/search; guessed storage keys 403; non-admin cannot call admin actions; oversized/wrong-signature upload rejected; presigned URL expiry; rate limits |
| Accessibility | Playwright + axe | Keyboard-only upload/filter flows; focus states; labels; contrast; modal focus trap |
| Build/quality | CI | ESLint, `tsc --noEmit`, `next build`, migration diff check, `npm audit` |

Rules:

- Tests use synthetic data only; no real people, credentials, or documents.
- Every security-critical mutation has an explicit cross-tenant test.
- Target: domain/permission/validation logic ≥ 80% statements; no numeric target for UI.
- CI blocks merge/deploy on any failure. Integration tests run against a disposable Postgres, never production.
- A feature is not "done" until its tests and documentation are done.

---

## 14. Deployment, migrations, and backups

### 14.1 Environments

| Environment | App | Database | Storage | Email |
|---|---|---|---|---|
| Local | `next dev` | Neon branch or local Postgres 17 (Docker) | R2 dev bucket | Console adapter |
| Preview (per PR) | Cloudflare preview deployment (or local) | Neon branch (limit 10; stale branches deleted) | R2 dev bucket prefix | Console/test address |
| Production | Cloudflare Workers (paid) | Neon production project | R2 production bucket | Resend |

Configuration is validated at boot (`lib/env.ts`); missing secrets fail fast. `.env.example` is updated with every new variable. No secret is ever committed.

### 14.2 CI/CD (GitHub Actions)

1. Install with `npm ci`.
2. Lint + typecheck.
3. Unit tests.
4. Integration tests against Postgres service container.
5. `drizzle-kit generate` diff check (no uncommitted schema drift).
6. Production build.
7. On `main` only, and only if all checks pass: run migrations against production, then deploy (`wrangler deploy` / OpenNext).
8. Post-deploy smoke test: home 200, catalogue 200, `/api/health` 200, DB query, R2 HEAD of a known seed object (optional).
9. Rollback: redeploy the previous Worker version (Cloudflare keeps prior deployments); migrations are forward-only and must remain backward compatible for one release.

### 14.3 Backups and recovery

| Asset | Method | Retention | RPO | RTO |
|---|---|---|---|---|
| Postgres | Nightly `pg_dump --format=custom`, encrypted (`age`) and uploaded to a separate R2 prefix `backups/db/` by GitHub Actions | 30 daily + 12 monthly | 24 h | ~4 h |
| Uploaded files | R2 is durable; app uses soft delete (30 days) and never deletes before replacement confirmation | 30-day recovery window | 0 for published files | Immediate for files; metadata from DB dump |
| Config/secrets | Documented in a password manager; `.env.example` in repo | — | — | ~1 h |

- **Restore drill:** monthly automated restore of the latest dump into a throwaway Neon branch + row-count/integrity checks; quarterly manual end-to-end restore with a random file fetch. Results recorded in `BACKUP_AND_RECOVERY.md`.
- **Documented limitation:** R2 has no bucket versioning and the free tier has no independent second copy. Losing the account/bucket loses files. Migration to a paid backup (second bucket/provider) is the documented next step once storage passes ~8 GB or the service becomes mission-critical.
- **Deletion safety:** two-phase replacement, soft delete, 30-day purge job; purge only after confirming the DB no longer references the object.

### 14.4 Monitoring and quota alerts

- Weekly review of Cloudflare usage, Neon storage/CU-hours, R2 storage/operations, Resend sends.
- Alert thresholds: R2 8 GB, Neon 700 MB, Cloudflare 80% of any included limit, Resend 80 emails/day.
- Uptime check (free external monitor) on `/api/health`; structured error logs reviewed after each deploy.

---

## 15. Development phases and milestones

Estimates assume one focused developer; they are planning aids, not commitments.

### Phase 1 — Foundation (≈2 weeks)

- Initialize Next.js 16 + TypeScript strict + Tailwind + shadcn/ui; folder layout and module boundaries.
- Typed env config; Drizzle + Postgres connection; first migrations (auth + taxonomy + resources skeleton).
- Better Auth: register, verify, login, logout, reset, session guards, roles.
- Design tokens, French layout shell, i18n scaffolding, error/loading/empty states.
- CI: lint, typecheck, unit tests, integration tests, build.
- **Exit:** a user can register, verify, log in, see a role-appropriate shell; CI green; migrations applied to a Neon branch.

### Phase 2 — Core marketplace (≈3 weeks)

- Taxonomy seed + admin read APIs; resource draft/edit; status machine + tests.
- Upload session + presigned PUT + confirm (magic bytes, size, SHA-256, duplicate warning).
- Authorized download with presigned GET + event/counter; 404/429 handling.
- Catalogue, filters, sorting, pagination; resource detail; related resources (exam ↔ correction).
- **Exit:** teacher uploads a PDF and publishes it; visitor finds it via search; unauthorized users cannot download drafts; duplicate warning works.

### Phase 3 — Teacher experience (≈2 weeks)

- Public teacher profile with privacy controls; dashboard (drafts, pending, published, rejected, archived).
- Edit/replace/archive/restore; bookmarks; per-resource download stats; account settings.
- **Exit:** full teacher journey passes E2E; replacement never loses the original before confirmation.

### Phase 4 — Moderation and administration (≈2 weeks)

- Reports (all reasons), moderation queue, publish/reject/quarantine/restore, audit history.
- Admin: users/roles, taxonomy CRUD (deactivate, no hard delete), platform settings, basic statistics.
- **Exit:** moderator resolves a report and the status + audit + notifications are correct; non-moderators are denied.

### Phase 5 — Hardening (≈1.5 weeks)

- Accessibility audit (keyboard, labels, contrast, focus, modals) and fixes.
- Performance: indexes verified with `EXPLAIN`, caching for public taxonomy/home, no N+1.
- Security tests, rate limits, headers/CSP, dependency audit, secret review.
- Backup workflow + first restore drill; quota dashboards/alerts.
- Arabic scaffolding verification (locale switch + `dir="rtl"` layout smoke test, not a full translation).
- **Exit:** security checklist passes; restore drill recorded; Lighthouse/a11y acceptable.

### Phase 6 — Production launch (≈1 week)

- Production project, domain, HTTPS, DNS, R2 production bucket/token, Resend domain verification (SPF/DKIM/DMARC).
- Legal pages (privacy, terms, takedown/contact), limitation notices, French copy review.
- Run migrations, seed real taxonomy (approved by owner), deploy, smoke tests, rollback rehearsal.
- Update `ARCHITECTURE.md`, `DECISIONS.md`, `TODO.md`, `CHANGELOG.md`, `DEPLOYMENT.md`, `BACKUP_AND_RECOVERY.md`, `DATABASE.md`.
- **Exit:** acceptance criteria in §22 of the brief demonstrated with evidence (test output, screenshots, smoke results).

**Out of scope for the initial release:** comments, ratings, notifications beyond in-app basics, document previews, OCR, malware scanning, OAuth, public API, full Arabic translation, mobile app.

---

## 16. Unresolved product decisions (owner input required)

Recommended answers are given; each needs explicit approval.

| # | Decision | Recommendation |
|---|---|---|
| D1 | Can visitors download, or must they log in? | **Login required.** Enables download accounting, per-user limits, abuse control, and a fair contribution model. Public users can browse and see metadata. |
| D2 | Publish immediately or pre-moderate? | **Publish immediately after email verification + file validation**, with post-moderation and quarantine; optionally force review for a user's first N uploads or after a report. Avoids a moderator bottleneck at launch. |
| D3 | Max file size, formats, and storage quota | **25 MB per file**; PDF/DOCX/PPTX/XLSX/ODT/ODS/JPEG/PNG; no `.doc`, archives, or executables. **150 MB free storage per formateur**, higher quotas paid (price TBD). |
| D4 | Teacher identity verification | **Self-declared + verified email**; explicitly state no OFPPT affiliation is verified or implied. Revisit if an official partnership exists. |
| D5 | Public profile fields | Display name, discipline/specialty, optional bio; center only if opted in; never email. |
| D6 | Takedown workflow | Public report form + contact address; moderator quarantine within 72 h; reporter notified of outcome; records retained. |
| D7 | Analytics retention | Raw download events 90 days (no IP), daily aggregates 24 months; audit logs 2 years; notifications 90 days. |
| D8 | Arabic launch timing | French MVP first; all strings externalized and RTL layout tested from Phase 1; Arabic translation in a later milestone. |
| D9 | Domain and legal entity | Owner supplies domain; publish privacy/terms/contact; consult Moroccan counsel on Law 09-08/CNDP obligations before collecting real data at scale. |
| D10 | Hosting choice | **B (Cloudflare Workers Paid + Neon + R2, $5/mo)**, because paid storage makes the service commercial. Vercel Pro ($20/mo) is the alternative. |
| D11 | Paid storage: provider, prices, billing | **Open.** Phase 1 ships quota + French notice + admin-granted increases. Checkout is deferred until the owner approves a payment provider (Stripe availability for Moroccan entities is a constraint), prices, invoicing, and refund terms. |

---

## 17. Approval checklist

Approving means recording the decisions in `DECISIONS.md` (proposal is not approval).

- [x] **A1.** Modular monolith with Next.js 16 + TypeScript strict (D-001 confirmed).
- [x] **A2.** PostgreSQL on Neon Free; no SQLite/D1.
- [x] **A3.** Better Auth for authentication; DB sessions; email verification.
- [x] **A4.** Cloudflare R2 private bucket + presigned uploads/downloads; AWS SDK behind a storage interface.
- [x] **A5.** Hosting: Architecture **B** (Cloudflare Workers Paid, $5/mo); Vercel Pro as alternative.
- [x] **A6.** Search: Postgres full-text + `pg_trgm`, behind a service interface.
- [x] **A7.** Data model and status machine as proposed (Section 8).
- [ ] **A8.** D1 download policy (recommended: login required) — not yet confirmed.
- [ ] **A9.** D2 publication policy (recommended: immediate + post-moderation) — implemented as default, not yet confirmed.
- [x] **A10.** D3 upload limits/formats and 150 MB free quota with paid increases (25 MB/file; allowlist; French notice).
- [x] **A11.** Backup plan: nightly encrypted dump to R2 + monthly restore drill.
- [x] **A12.** Phase plan and MVP scope (Section 15).

After approval (recorded 2026-12-11): update `DECISIONS.md`, `ARCHITECTURE.md`, and `TODO.md`, then begin Phase 1. Phase 1 foundation is now implemented; later phases remain.

---

## 18. Facts, assumptions, and items to re-verify

**Verified from official documentation on 2026-12-11:** Vercel plan limits and Hobby pausing behavior; Cloudflare Workers request/CPU/bundle limits and $5 paid plan; R2 free storage/operations, free egress, presigned URL support, absence of bucket versioning, checksum limitations; Neon Free quotas, no inactivity pause, 6-hour history, 1 manual snapshot, write blocking at 1 GB; Supabase Free storage/pausing; D1 limits; Resend Free daily/monthly caps; GitHub Actions public-repo billing; OpenNext Next.js/Worker size/Windows notes.

**Assumptions (not verified):**

- Domain pricing (~$10–40/yr) and TLD choice.
- Expected MVP volume: < 1,000 users, < 2,000 resources, average file 5–10 MB.
- Cloudflare Workers region choice sufficient for Moroccan latency.
- Resend deliverability from a newly registered domain after proper DNS setup.
- Better Auth's current defaults (hashing parameters, rate-limit storage) and long-term maintenance; pin the version and review on upgrade.
- Cloudflare Workers/OpenNext behavior on the chosen Node.js runtime.

**Must be re-checked before launch:** all free-tier quotas, R2 pricing change effective 2027-01-01, provider terms, Neon region availability, and legal/privacy obligations. Quotas are temporary facts, not architecture.

---

*End of proposal. Approved for implementation on 2026-12-11; see `DECISIONS.md` for the live decision record.*
