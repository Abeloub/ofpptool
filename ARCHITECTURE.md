# Architecture — Current Status

**Status: proposed direction only. The implementation stack and providers have not been approved.**

## Direction
Use a modular monolith for the first release. Keep domain responsibilities separate without creating microservices prematurely.

## Candidate modules
- Authentication and identity
- Teacher profiles
- Resource catalogue and lifecycle
- Taxonomy: disciplines, specialties, modules, levels, languages, tags
- File storage and authorized downloads
- Search and discovery
- Bookmarks
- Reports and moderation
- Administration
- Notifications and analytics

## Domain invariants
- Teachers may modify only their own resources unless a moderator/admin permission explicitly allows otherwise.
- Public search must expose only resources in an approved public state.
- Exams and their corrections can be linked as related resources.
- Store file bytes in object storage and file metadata in the relational database.
- Storage is private by default; downloads require authorization.
- Resource state transitions are validated server-side.
- File replacement/deletion must not leave database records pointing to missing objects.

## Provider boundaries to evaluate
Authentication, database, object storage, email, background processing, and search. Introduce adapters only where they provide a real testing or migration benefit.

## Decisions still open
Framework; database; hosting; authentication; object storage; upload limits; public-vs-authenticated download policy; moderation-before-publication policy; backup/restore; search implementation.

## Required proposal
Compare at least two viable free-tier-first architectures using current official provider documentation. Include quotas, costs, data model, authorization, upload/download lifecycle, search, backups, testing, security, and migration path. Update this file only after decisions are approved.
