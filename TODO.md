# TODO — Project Roadmap

Legend: `[ ]` not started · `[-]` in progress · `[x]` completed · `[?]` decision needed

> Phase 0 deliverables are in `TECHNICAL_PROPOSAL.md` (2026-12-11). The owner authorized implementation and set the 150 MB free quota with paid increases. Remaining product decisions are tracked in `DECISIONS.md`.

## Phase 0 — Discovery and architecture
- [x] Inspect repository, existing code, and documentation.
- [x] Identify requirements, contradictions, and unresolved product decisions.
- [x] Compare free-tier-first hosting architectures using official documentation.
- [x] Compare framework, database, authentication, object storage, and deployment options.
- [x] Design relational schema and entity relationships.
- [x] Define resource states and valid transitions.
- [x] Define Visitor, Teacher, Moderator, and Administrator permissions.
- [x] Propose upload limits, allowed formats, and download access policy.
- [x] Define backup, restore, and export strategy.
- [x] Deliver architecture diagram, risk register, cost estimate, and phased plan.
- [x] Obtain approval to begin implementation.
- [?] Payment provider, prices, and billing terms (D-007).
- [?] Download policy and publication policy (D-008, D-009).

## Phase 1 — Foundation
- [x] Initialize Next.js 16, TypeScript strict, Tailwind v4, next-intl, Vitest.
- [x] Configure environment validation and `.env.example`.
- [x] Add Drizzle schema for auth, profiles, taxonomy, resources, files, uploads, audit, settings.
- [x] Generate and commit the initial SQL migration.
- [x] Implement Better Auth email/password, DB sessions, roles, guards, and auth pages.
- [x] Add French default and Arabic/RTL routing shell.
- [x] Implement the 150 MB quota rule, French notice, and dashboard display.
- [x] Add CI: lint, typecheck, tests, production build, migration drift check.
- [ ] Provision Neon and R2; run migrations; verify register → login → dashboard against a real database.
- [ ] Add integration tests against disposable PostgreSQL in CI.
- [x] Add production security headers and CSP (nonce-based, injected in `src/proxy.ts`).
- [ ] Replace the placeholder logout/home navigation with complete locale-aware navigation.

## Phase 2 — Marketplace
- [ ] Resource create/edit/archive with server-side ownership checks.
- [ ] Upload session API and R2 presigned PUT.
- [ ] Confirm upload: size, MIME, magic bytes, SHA-256, duplicate warning.
- [ ] Quota enforcement inside the upload transaction.
- [ ] Authorized download with presigned GET, download event, rate limit.
- [ ] Catalogue, search, filters, sorting, pagination.
- [ ] Resource details and related resources.
- [ ] Seed taxonomy (disciplines, specialties, modules, levels, resource types).

## Phase 3 — Teacher experience
- [ ] Teacher profiles and privacy settings.
- [ ] Dashboard lists: drafts, pending, published, rejected, archived.
- [ ] Bookmarks and per-resource statistics.
- [ ] Account deletion/export workflow.

## Phase 4 — Moderation and administration
- [ ] Reporting workflow and moderation queue.
- [ ] Moderation history and append-only audit trail.
- [ ] Taxonomy management.
- [ ] User and role administration.
- [ ] Admin-granted storage quota UI (manual payment handling until D-007).
- [ ] Notifications.

## Phase 5 — Hardening and production
- [ ] Security and authorization review with cross-tenant tests.
- [ ] Accessibility, responsive, and performance testing.
- [ ] Nightly encrypted database backup and restore drill.
- [ ] Monitoring and quota warning thresholds.
- [ ] Arabic translation and RTL verification.
- [ ] Cloudflare Workers deployment, smoke tests, and rollback rehearsal.
