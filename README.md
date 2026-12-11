# OFPPT Teachers Resource Marketplace

A French-first educational resource marketplace for teachers in Morocco to publish, organize, discover, and download Cours, TD, TP, Examens, Corrigés, Présentations, and other teaching materials.

> Independent platform: do not claim official OFPPT affiliation or endorsement without authorization.

## Status

Phase 1 foundation is implemented: Next.js 16, TypeScript strict, PostgreSQL schema and migrations, Better Auth, French/Arabic routing, and the 150 MB storage quota with its French notice.

Auth and database flows are **not yet exercised end-to-end**, because no Neon database or R2 bucket has been provisioned. `ARCHITECTURE.md` records the approved structure; `TECHNICAL_PROPOSAL.md` records verified provider facts and risks.

## Stack

| Layer | Choice |
|---|---|
| App | Next.js 16 App Router, React 19, TypeScript strict |
| UI | Tailwind CSS v4, next-intl (French default, Arabic/RTL) |
| Database | PostgreSQL on Neon, Drizzle ORM + SQL migrations |
| Auth | Better Auth (email/password, DB sessions, roles) |
| Files | Cloudflare R2 private bucket, presigned URLs (upload phase) |
| Email | Resend, behind an adapter (not configured yet) |
| Hosting | Cloudflare Workers Paid ($5/mo) for production; Vercel Hobby for previews |
| Tests | Vitest, Playwright (later for E2E) |

## Getting started

Prerequisites: Node.js 22.12+ (Node 24 LTS recommended) and npm.

```bash
npm install
cp .env.example .env.local   # PowerShell: Copy-Item .env.example .env.local
```

Fill `.env.local`:

- `DATABASE_URL`: Neon pooled connection string.
- `AUTH_SECRET`: at least 32 characters (`openssl rand -hex 32`).
- `APP_URL`: `http://localhost:3000` locally.

Then apply the schema and start the app:

```bash
npm run db:migrate
npm run dev
```

Open http://localhost:3000/fr. Arabic/RTL is at `/ar`.

## Storage policy

Every formateur gets **150 MB free** (157,286,400 bytes), enforced server-side. Larger quotas are paid; until a payment provider is selected, increases are granted manually by an administrator. The user-facing French notice is in `messages/fr.json` (`Dashboard.storageUpgrade`, `Storage.quotaReached`).

Manual increase (run in one transaction; keep the audit row):

```sql
BEGIN;
UPDATE teacher_profiles
SET storage_quota_bytes = storage_quota_bytes + 1073741824, updated_at = now()
WHERE user_id = '<user-id>';
INSERT INTO storage_grants (id, user_id, bytes, source, payment_reference)
VALUES (gen_random_uuid()::text, '<user-id>', 1073741824, 'admin', '<reference>');
INSERT INTO audit_logs (action, entity_type, entity_id, metadata)
VALUES ('storage.grant', 'user', '<user-id>', '{"bytes": 1073741824}'::jsonb);
COMMIT;
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm test` | Unit tests (Vitest) |
| `npm run db:generate` | Generate SQL migration from schema |
| `npm run db:migrate` | Apply pending migrations |

## Documentation

- `AGENTS.md` — permanent instructions for AI coding agents.
- `PROJECT_SPEC.md` — full product and engineering master specification.
- `TECHNICAL_PROPOSAL.md` — Section 23 deliverable: providers, architecture comparison, costs, risks.
- `ARCHITECTURE.md` — implemented architecture and boundaries.
- `DECISIONS.md` — accepted and pending decisions.
- `TODO.md` — phased roadmap.
- `TESTING.md` — test strategy and current coverage.
- `SECURITY.md` — security and privacy requirements.
- `CHANGELOG.md` — project changes.
- `.env.example` — environment variable template.

## Known limitations

- No production database, object storage, or email provider is configured in this repository.
- No admin UI yet; storage increases require a manual database/admin action.
- Payment checkout is not implemented.
- Uploads, downloads, search, and moderation are not implemented yet (Phases 2–4).
- `npm audit` reports a moderate advisory in `drizzle-kit`'s development-only dependency chain; it is not shipped to production and has no non-breaking fix yet.

Do not present planned features as implemented.
