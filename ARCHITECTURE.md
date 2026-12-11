# Architecture — Current Status

**Status: approved for implementation on 2026-12-11. Phase 1 foundation exists; later phases are not implemented.**

## Shape

Modular monolith: one Next.js application, one PostgreSQL database, one private R2 bucket, one email provider. The UI does not query the database directly.

```
src/
  app/
    [locale]/            # French/Arabic routes, layouts, pages
    api/auth/[...all]/   # Better Auth handler
    api/health/          # liveness + database check
  components/            # shared UI (header, footer, auth form)
  db/
    schema/              # Drizzle tables by concern
    migrations/          # committed SQL
    client.ts            # lazy postgres.js connection
  i18n/                  # next-intl routing, request config, navigation
  lib/                   # env validation, constants
  modules/
    auth/                # Better Auth config, session guards, actions
    resources/           # status machine (domain logic)
    storage/             # quota rules and French formatting
  proxy.ts               # locale routing
messages/fr.json, ar.json
tests/                   # unit tests
```

## Providers

| Concern | Provider | Notes |
|---|---|---|
| Hosting | Cloudflare Workers Paid | $5/mo; commercial use; OpenNext adapter added at deploy time |
| Preview/dev | Vercel Hobby | Not for commercial production |
| Database | Neon PostgreSQL Free | 1 GB/project, scale-to-zero, no inactivity pause |
| Auth | Better Auth + our PostgreSQL | DB sessions, no per-MAU pricing |
| Files | Cloudflare R2 | Private bucket, free egress, presigned URLs |
| Email | Resend | Behind an adapter; not configured |
| Search | PostgreSQL FTS | Phase 2 |

## Domain invariants

- Teachers may modify only their own resources unless a moderator/admin permission explicitly allows otherwise.
- Public search must expose only resources in an approved public state.
- Exams and their corrections can be linked as related resources.
- File bytes live in object storage; metadata lives in PostgreSQL.
- Storage is private by default; downloads require authorization.
- Resource state transitions are validated server-side by the state machine in `src/modules/resources/status.ts`.
- File replacement/deletion must not leave database records pointing to missing objects.
- Storage quota is enforced server-side: 150 MB free per formateur, paid increases.
- Payment card data never enters this application; the payment provider is not yet selected.

## Implemented boundaries

- **Auth**: Better Auth owns password hashing and session tokens. Guards call `getSession`, `requireUser`, and `requireRole`; ownership checks are added with the resource mutations in Phase 2.
- **Quota**: pure rules in `src/modules/storage/quota.ts`; the database stores `storage_quota_bytes` and `storage_used_bytes`. The usage column must be updated in the same transaction as file changes.
- **i18n**: all UI strings are in `messages/`; the layout sets `lang` and `dir` from the locale. No hard-coded LTR-only layout assumptions beyond the tested shell.
- **Errors**: auth actions return stable codes; the client maps them to localized messages. Internal details are not returned.
- **Database**: Drizzle parameterized queries only. Migrations are committed and generated from the schema.
- **Security headers**: static headers in `next.config.ts`; nonce-based CSP generated per request in `src/proxy.ts`. Every page is dynamic because the nonce must be applied at render time.

## Decisions still open

Download policy (login required is the working default); moderation-before-publication policy; payment provider, prices, invoicing, and refunds; teacher identity verification; public profile fields; analytics retention; Arabic translation completeness; domain and legal entity.

## Required next steps

1. Provision Neon and R2; run migrations; exercise register → login → dashboard end-to-end.
2. Phase 2: resource create/edit, upload sessions, presigned uploads, download authorization, catalogue and search.
3. Add integration tests against a disposable PostgreSQL database in CI.
4. Update this file when the upload/download and moderation flows exist.
