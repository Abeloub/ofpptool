# Changelog

## Unreleased

### Added (2026-12-11)
- `TECHNICAL_PROPOSAL.md`: Section 23 deliverable — verified free-tier facts, hosting comparison, stack, costs, risks, data model, security, testing, deployment, phases.
- Phase 1 foundation:
  - Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS v4.
  - next-intl routing for French (default) and Arabic (RTL).
  - Drizzle schema and initial migration: auth, teacher profiles, storage grants, taxonomy, resources, files, upload sessions, relationships, audit logs, settings.
  - Better Auth email/password with database sessions, roles, guards, register/login/logout.
  - **150 MB free storage quota per formateur**, server-side quota rules, French payment notice, dashboard usage display, and manual-grant schema for paid increases.
  - Health endpoint and CI workflow (lint, typecheck, tests, build, migration drift).
  - Vitest tests for quota boundaries/formatting and the resource status machine.

### Changed
- `.env.example` now documents the selected providers and variable names.
- `README.md`, `ARCHITECTURE.md`, `DECISIONS.md`, `TODO.md`, and `SECURITY.md` reflect the implemented foundation.
- Production hosting recommendation is Cloudflare Workers Paid ($5/mo), because paid storage makes the service commercial.

### Security
- Nonce-based Content Security Policy (no `unsafe-eval` or `unsafe-inline` for scripts in production) and security headers: `nosniff`, referrer policy, `X-Frame-Options`, COOP, permissions policy, HSTS in production.

### Known limitations
- No Neon database or R2 bucket is provisioned; auth and database flows are not verified end-to-end.
- Uploads, downloads, search, moderation, and payment checkout are not implemented.
- `npm audit` reports a moderate advisory in `drizzle-kit`'s development-only dependency chain (no non-breaking fix available).
