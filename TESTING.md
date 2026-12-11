# Testing and Quality Strategy

Testing must verify business rules and security, not only whether pages render.

## Required checks
Run relevant formatting/linting, type checks, unit/integration tests, and production build. Report actual commands and results, including skipped checks.

## Unit tests
- Validation and normalization
- Resource state transitions
- Role, permission, and ownership rules
- Search filters
- File metadata and checksum handling
- Related-resource constraints

## Integration tests
- Authentication/session behavior
- Database constraints and transactions
- Resource create/update/archive
- Upload and storage failure handling
- Authorized and unauthorized downloads
- Public search visibility by resource state
- Reports and moderation actions

## End-to-end journeys
Teacher: register, sign in, complete profile, upload a resource, submit/publish, edit own resource, link exam and correction, review status.

Visitor: open catalogue, search, filter, open details, preview/download according to approved policy.

Moderator: open report queue, review a report, take an authorized action, verify status and audit history.

## Security tests
- Teacher A cannot edit/delete Teacher B's resource.
- Unpublished resources do not leak through APIs or search.
- Private files cannot be accessed by guessing URLs or storage keys.
- Non-admin users cannot perform admin actions.
- Server-side upload validation cannot be bypassed.
- Rate limits are effective.

Use synthetic test data only. Never use real personal data, credentials, or private documents in tests.
