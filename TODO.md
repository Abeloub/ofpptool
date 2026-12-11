# TODO — Project Roadmap

Legend: `[ ]` not started · `[-]` in progress · `[x]` completed · `[?]` decision needed

## Phase 0 — Discovery and architecture
- [ ] Inspect repository, existing code, and documentation.
- [ ] Identify requirements, contradictions, and unresolved product decisions.
- [ ] Compare at least two free-tier-first hosting architectures using official documentation.
- [ ] Compare framework, database, authentication, object storage, and deployment options.
- [ ] Design relational schema and entity relationships.
- [ ] Define resource states and valid transitions.
- [ ] Define Visitor, Teacher, Moderator, and Administrator permissions.
- [ ] Define upload limits, allowed formats, and download access policy.
- [ ] Define backup, restore, and export strategy.
- [ ] Deliver architecture diagram, risk register, cost estimate, and phased plan.
- [ ] Obtain approval before major implementation decisions.

## Phase 1 — Foundation (after approval)
- [ ] Initialize approved stack and project structure.
- [ ] Configure environment and secrets.
- [ ] Add migrations, constraints, and initial schema.
- [ ] Implement authentication and server-side authorization.
- [ ] Establish design system and routing.
- [ ] Add CI: lint, typecheck, tests, production build.

## Phase 2 — Marketplace
- [ ] Resource create/edit/archive.
- [ ] Private file upload and metadata.
- [ ] Authorized download.
- [ ] Catalogue, search, filters, sorting, pagination.
- [ ] Resource details and related resources.
- [ ] Checksum-based duplicate warnings.

## Phase 3 — Teacher experience
- [ ] Teacher profiles and privacy settings.
- [ ] Dashboard and publication history.
- [ ] Draft, pending, published, rejected, archived views.
- [ ] Bookmarks and basic statistics.

## Phase 4 — Moderation and administration
- [ ] Reporting workflow and moderation queue.
- [ ] Moderation history and audit trail.
- [ ] Taxonomy management.
- [ ] User and role administration.

## Phase 5 — Hardening and production
- [ ] Security and authorization review.
- [ ] Accessibility, responsive, and performance testing.
- [ ] Backup restoration exercise.
- [ ] Monitoring and quota warning thresholds.
- [ ] Arabic translation and RTL verification.
- [ ] CI/CD, production smoke tests, rollback, deployment and recovery documentation.
