# Architecture and Product Decisions

Record each decision with date, status, context, alternatives, rationale, consequences, and approver.

Statuses: **Accepted**, **Proposed**, **Pending**, **Rejected**, **Superseded**.

## D-001 — Modular monolith
- Status: Proposed by project specification; confirm during architecture review.
- Rationale: One developer should be able to build and operate the initial release economically.
- Consequence: Separate domain modules within one application; split services only when evidence justifies it.

## D-002 — French-first, Arabic-ready
- Status: Accepted product requirement.
- Decision: French is the initial UI language; centralize translations and prepare RTL layouts.
- Consequence: Avoid hard-coded UI strings and left-to-right-only assumptions.

## D-003 — Private-by-default file storage
- Status: Accepted security requirement.
- Decision: Store documents privately and authorize access through the application or short-lived signed URLs.
- Consequence: Public resource metadata and file-download permission are separate concerns.

## D-004 — Technology providers not yet selected
- Status: Pending.
- Decision: No framework, database, hosting, auth, or storage provider is approved.
- Next step: Compare current options using official documentation and obtain user approval.

## Pending product decisions
- Can visitors download, or is login required?
- Are uploads published immediately or reviewed first?
- What are the maximum file size and allowed formats?
- How are teacher accounts/identities verified?
- Which profile fields are public and optional?
- What is the copyright takedown workflow?
- How long are download analytics and audit events retained?
