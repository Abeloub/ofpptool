# Agent Instructions — OFPPT Teachers Resource Marketplace

## Source of truth
- `PROJECT_SPEC.md` contains the detailed product and engineering requirements.
- `DECISIONS.md` records approved decisions. A proposal is not an approval.
- `ARCHITECTURE.md` describes the current architecture status.
- `TODO.md` tracks delivery progress.
- Inspect the actual repository before changing code. Do not assume planned features exist.

## Current status
The product scope is documented, but the framework, database, authentication provider, object storage, and hosting provider are **not yet selected**. The first deliverable is the technical proposal requested in Section 23 of `PROJECT_SPEC.md`. Do not begin broad implementation before approval of major architecture choices.

## Priorities
1. Data integrity and reliability.
2. Security and privacy.
3. Maintainability.
4. Performance and gradual scalability.
5. Usability and accessibility.
6. Low initial operating cost.

## Engineering rules
- Prefer a modular monolith for the initial release. Do not introduce microservices without measurable justification.
- Inspect relevant code, dependencies, data flows, and tests before modifying files.
- Keep UI, business logic, persistence, and provider integrations separated.
- Use strict typing where supported; avoid `any` and unsafe casts unless justified.
- Centralize validation and error handling.
- Use database migrations, constraints, and transactions for important invariants.
- Use bounded queries and pagination. Avoid unbounded data retrieval.
- Add dependencies only after checking maintenance, licensing, security, size, and existing alternatives.
- Do not overwrite working code without understanding its purpose.

## Security and product rules
- Enforce authorization on the server; never rely only on frontend controls.
- Apply least privilege and verify resource ownership server-side.
- Treat uploads as untrusted. Never execute uploaded files, scripts, or macros.
- Keep file storage private by default and authorize downloads.
- Never expose secrets in source code, browser bundles, logs, or error messages.
- Do not commit real credentials, private user data, or private educational documents.
- Do not expose private email addresses or optional training-center details by default.
- Require contributors to confirm permission to share materials.
- Do not imply official OFPPT affiliation or endorsement without authorization.
- French is the initial UI language; prepare for Arabic and RTL.

## Free-tier rules
Verify current quotas and policies using official provider documentation. Distinguish facts from assumptions. Document storage, bandwidth, database, execution, backup, inactivity, and egress limits. Explain paid-service requirements before introducing them. Avoid unnecessary provider lock-in.

## Workflow and completion
Before a non-trivial change, identify scope, affected modules, risks, and tests. After changes, run relevant tests, linting, type checks, and production build where available. Report actual commands and results; never claim checks passed unless run. Update `TODO.md`, `CHANGELOG.md`, `DECISIONS.md`, and technical docs when applicable. A feature is not complete merely because its UI renders.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
