# Security and Privacy Requirements

## Identity and authorization
- Use a maintained authentication provider/library; do not implement cryptography manually.
- Enforce authorization server-side on every protected operation.
- Apply least privilege and verify resource ownership from the authenticated identity.
- Protect administrative and moderation actions with explicit permissions.

## Uploads and downloads
- Treat all uploaded files as untrusted.
- Enforce size and extension allowlists server-side; inspect MIME and file signatures where feasible.
- Sanitize display names and generate opaque storage keys.
- Prevent path traversal and unauthorized overwrite.
- Store documents privately by default.
- Authorize every download or issue short-lived, object-scoped signed URLs.
- Never execute uploaded content, macros, or scripts.
- Isolate document parsing, preview, OCR, and scanning from privileged application processes.
- If malware scanning is unavailable, document the limitation and restrict access to unverified uploads.

## Application security
- Validate all untrusted input.
- Use parameterized database operations or a safe ORM.
- Protect against XSS, CSRF where applicable, injection, broken access control, and request abuse.
- Apply request-size limits, rate limits, HTTPS, and appropriate security headers.
- Never expose stack traces, secrets, or sensitive data to users.

## Privacy and content
- Do not expose private email addresses or training-center details by default.
- Collect only necessary personal information and define retention periods.
- Provide account deletion/export procedures.
- Require contributors to confirm permission to share materials.
- Provide reporting and takedown mechanisms.
- Do not claim official OFPPT endorsement without authorization.

## Secrets and incidents
- Keep secrets in environment/secret management, never source code or frontend bundles.
- Commit only `.env.example` with placeholders.
- Rotate exposed credentials and document incident recovery.
