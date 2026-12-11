# MASTER PROJECT PROMPT — OFPPT TEACHERS RESOURCE MARKETPLACE

## 1. YOUR ROLE AND MISSION

Act as a senior software architect, full-stack engineer, database architect, cybersecurity engineer, UI/UX designer, DevOps engineer, and QA engineer.

Your mission is to design and implement a production-quality educational resource marketplace for OFPPT teachers in Morocco.

This is not a simple CRUD application or a basic file-sharing website.

Build a maintainable, secure, responsive, well-structured platform that allows teachers to publish, organize, discover, download, and manage educational resources.

**Primary constraints, in priority order:**

1. Reliability and data integrity.
2. Security and privacy.
3. Maintainability and clean architecture.
4. Scalability and performance.
5. Excellent user experience.
6. Free-tier-first infrastructure and minimal operating costs.

Avoid unnecessary complexity, premature microservices, expensive infrastructure, and unnecessary dependencies.

The application must be deployable using free-tier hosting services initially, while retaining a clear migration path to paid infrastructure when usage grows.

---

# 2. FIRST ACTION: UNDERSTAND THE PROJECT

Before writing code:

1. Read all existing project documentation.
2. Inspect the repository and its existing files.
3. Read AGENTS.md and follow its instructions.
4. Examine existing dependencies, scripts, architecture, and configuration.
5. Identify incomplete requirements and technical contradictions.
6. Produce an implementation plan.
7. Identify architectural risks and infrastructure limitations.
8. Propose a technology stack with clear justifications.

Do not overwrite or replace existing working code without understanding its purpose.

Do not generate a completely new architecture if a suitable architecture already exists.

Do not start implementing everything in one uncontrolled operation.

Divide the work into manageable phases with verifiable milestones.

---

# 3. PRODUCT VISION

Create a centralized educational resource-sharing platform for OFPPT teachers in Morocco.

The platform should make it easy to share and discover:

- Courses (Cours).
- Tutorials and exercises (TD).
- Practical work (TP).
- Examinations (Examens).
- Examination corrections (Corrigés).
- Presentations (Présentations).
- Teaching materials (Supports pédagogiques).
- Technical documentation.
- Other educational documents.

The platform should support teachers from different disciplines, specialties, training programs, and levels.

It must be useful for both contributors and teachers looking for resources.

Important: Do not claim official OFPPT affiliation or institutional endorsement without authorization.

## Core product philosophy

- Sharing must be simple.
- Finding resources must be fast.
- Resource classification must be consistent.
- Uploaded files must be protected.
- Authors must retain control over their publications.
- The platform must not become cluttered with duplicate, misleading, or irrelevant documents.
- Every important operation must have predictable behavior and useful feedback.

---

# 4. TECHNOLOGY STACK SELECTION

Before choosing technologies, investigate currently available free-tier hosting options and their actual limitations.

Do not rely on outdated pricing or assumptions.

Evaluate:

- Commercial-use eligibility.
- Storage quotas.
- Database size limits.
- Monthly bandwidth and egress.
- Serverless execution limits.
- Function execution duration.
- Cold starts and inactivity policies.
- File upload limitations.
- Database connection limitations.
- Backup availability.
- Custom domain support.
- Deployment restrictions.
- Whether free projects can be suspended or deleted after inactivity.

Use official provider documentation when researching these limits.

## Stack selection criteria

Prefer:

- TypeScript for application development.
- A mature, well-maintained frontend framework.
- A relational database, preferably PostgreSQL when practical.
- Object storage for uploaded documents.
- A hosting provider with a sustainable free tier.
- A reliable authentication solution.
- Automated deployment through GitHub.
- A maintainable component system.
- Standard, portable APIs.

Evaluate appropriate combinations such as:

- React + Vite or Next.js.
- Cloudflare Pages / Workers.
- Supabase.
- Neon PostgreSQL.
- Cloudflare D1.
- Other suitable free-tier providers.

These are candidates, not mandatory choices.

Select the stack based on the actual application's requirements and the current hosting terms.

### Important architectural requirement

Do not tie the entire application to one hosting provider.

Use abstraction layers for:

- Authentication.
- Database access.
- File storage.
- Email delivery.
- Background processing.
- Search.

For example, the application should be able to switch storage providers without rewriting the resource-management business logic.

Avoid unnecessary abstractions. Introduce provider interfaces where a realistic migration or testing benefit exists.

Produce a technology comparison and final recommendation before implementation.

---

# 5. APPLICATION ARCHITECTURE

Use a modular monolith architecture for the initial release.

Do not introduce microservices unless a measurable requirement justifies them.

Organize the application into clear functional modules.

Suggested modules:

1. Authentication.
2. User profiles.
3. Teacher management.
4. Resource management.
5. Resource taxonomy.
6. Search and discovery.
7. File storage.
8. Downloads.
9. Bookmarks.
10. Comments and ratings (later phase).
11. Notifications.
12. Moderation.
13. Administration.
14. Analytics.

Keep responsibilities separated.

The UI must not contain database access logic or complicated business rules.

Use:

- Reusable components.
- Centralized validation.
- Consistent error handling.
- Typed interfaces.
- Clear service boundaries.
- Database migrations.
- Environment-based configuration.

Avoid:

- Giant components.
- Duplicate business logic.
- Unnecessary global state.
- Excessive dependencies.
- Circular imports.
- Hard-coded configuration.
- Direct database queries scattered throughout the frontend.

Document the architecture and important design decisions.

---

# 6. USER ROLES AND PERMISSIONS

Implement role-based access control.

## Visitor

Can:

- Browse published resources.
- Search and filter resources.
- View resource details.
- View public teacher profiles.
- Register and log in.

Whether downloads require authentication must be established as a product decision before implementation.

## Registered teacher

Can:

- Manage their profile.
- Upload resources.
- Edit their own resources.
- Delete or archive their own resources.
- View their publication history.
- Track their resources' download statistics.
- Bookmark resources.
- Report inappropriate or unauthorized content.
- Manage related educational documents.

## Moderator

Can:

- Review reported resources.
- Review pending publications when moderation is enabled.
- Remove or quarantine problematic documents.
- Resolve reports.
- Suspend or restrict problematic publications according to permissions.
- View moderation history.

## Administrator

Can:

- Manage users.
- Assign roles.
- Manage disciplines and specialties.
- Manage resource categories.
- Manage modules and levels.
- Manage platform configuration.
- Access moderation tools.
- Review platform analytics.
- Manage system-level settings.

### Authorization requirements

Enforce permissions on the server.

Never rely exclusively on frontend visibility or disabled buttons.

A user must never be able to modify another teacher's resources by changing an ID in an API request.

Apply least privilege.

Maintain an audit trail for privileged operations.

---

# 7. RESOURCE MANAGEMENT SYSTEM

This is the central feature of the application.

Each resource should have structured metadata.

## Required fields

- Title.
- Description.
- Resource type.
- Discipline.
- Author.
- File.
- Language.
- Publication status.
- Creation date.

## Optional fields

- Specialty / Filière.
- Module.
- Level.
- Training year.
- Tags.
- Related resources.
- Training center, only when the author chooses to share it.
- Additional references.
- License or sharing-permission declaration.

## Resource types

Use a manageable taxonomy:

- Cours.
- TD.
- TP.
- Examen.
- Corrigé.
- Présentation.
- Support pédagogique.
- Autre.

Allow administrators to manage categories without modifying source code.

## Resource statuses

Implement explicit states:

- Draft.
- Pending review.
- Published.
- Rejected.
- Archived.
- Quarantined.

Define valid state transitions.

Do not allow arbitrary status changes from the client.

## Related resources

Implement relationships between documents.

Examples:

- An exam and its correction.
- A course and its corresponding TD.
- Multiple documents belonging to the same module.
- Several resources forming a complete teaching package.

A correction should be linkable to the examination it belongs to.

Provide a clear related-resources section on resource detail pages.

## Duplicate prevention

Implement reasonable duplicate detection.

Use file checksums to detect identical files.

Warn users when a matching document already exists.

Do not automatically reject files solely because their content or title resembles another resource.

Allow authorized users to review and resolve duplicates.

---

# 8. DOCUMENT UPLOAD AND STORAGE

File management is a critical part of this application.

Uploaded documents must be handled securely and efficiently.

## Supported formats

Initially consider:

- PDF.
- DOCX.
- DOC, only if safe processing is available.
- PPTX.
- XLSX.
- ODT.
- ODS.
- JPEG.
- PNG.

Other formats should require explicit approval.

Block executable formats and unsafe file types.

## Upload requirements

- Validate extensions.
- Validate MIME types.
- Validate file signatures where feasible.
- Enforce configurable file-size limits.
- Sanitize filenames.
- Generate unique storage keys.
- Prevent path traversal.
- Prevent unauthorized file access.
- Handle interrupted uploads.
- Provide upload progress.
- Display meaningful errors.
- Detect duplicate files using checksums.

Never trust the filename or MIME type supplied by the browser.

## Storage architecture

Keep uploaded documents separate from the relational database.

Store file metadata in the database and actual file contents in object storage.

Use private storage by default.

Serve downloads through an authorization-aware endpoint or short-lived signed URLs.

Never expose private storage credentials in frontend code.

Never commit storage keys, access tokens, or service credentials.

## Free-tier optimization

Before selecting a storage provider, investigate its current free-tier limitations.

Account for:

- Maximum storage.
- File size.
- Download bandwidth.
- Egress fees.
- Request limits.
- Upload restrictions.

Design the system to support future storage migration.

Do not assume unlimited free storage or bandwidth.

## Upload processing

Keep the initial upload workflow simple.

Later, introduce isolated background processing for:

- Malware scanning.
- PDF thumbnail generation.
- Document previews.
- Metadata extraction.
- Text extraction.
- OCR.

Never execute macros or embedded scripts.

Do not process untrusted documents inside privileged application processes.

If malware scanning is unavailable on the initial free tier, clearly document this limitation and restrict access to unverified uploads.

---

# 9. SEARCH AND DISCOVERY

Search quality is one of the most important parts of the platform.

Implement a fast and predictable resource discovery experience.

## Search criteria

Allow searches by:

- Title.
- Description.
- Discipline.
- Specialty.
- Module.
- Resource type.
- Level.
- Language.
- Tags.
- Author.

## Filters

Provide combinable filters.

Examples:

- Show all Hydraulique courses.
- Show all Routes exams.
- Show all TDs for a specific module.
- Show all documents for a particular level.
- Show all examinations with available corrections.

## Sorting

Initially support:

- Newest.
- Most downloaded.
- Most relevant.
- Recently updated.

Use database indexing appropriately.

Implement pagination.

Never retrieve an unlimited number of documents in one request.

## Search scalability

Start with PostgreSQL full-text search or an equivalent database-supported solution.

Avoid introducing Elasticsearch or another expensive search service in the MVP.

Keep search logic modular so an external search engine can be introduced later.

Consider French and Arabic search requirements when designing text normalization and indexing.

---

# 10. USER INTERFACE AND EXPERIENCE

Build a professional educational marketplace, not a generic administration dashboard.

## Visual direction

The interface should be:

- Modern.
- Clean.
- Professional.
- Lightweight.
- Consistent.
- Accessible.
- Responsive.

Avoid excessive gradients, unnecessary animations, oversized cards, and decorative UI elements that reduce usability.

Prioritize information hierarchy and readability.

Use a consistent design system.

Define:

- Colors.
- Typography.
- Spacing.
- Border radius.
- Shadows.
- Buttons.
- Form fields.
- Cards.
- Tables.
- Navigation.
- Modals.
- Notifications.

## Main pages

### 1. Homepage

Include:

- Platform introduction.
- Prominent search bar.
- Browse by discipline.
- Browse by resource type.
- Recently published resources.
- Popular resources.
- Latest contributing teachers.
- Clear registration and contribution calls to action.

### 2. Resource catalogue

Include:

- Search.
- Filters.
- Sorting.
- Pagination.
- Resource cards or compact list view.
- Resource type indicators.
- Discipline and module metadata.

### 3. Resource detail page

Display:

- Title.
- Description.
- Author.
- Resource type.
- Discipline.
- Module.
- Level.
- Publication date.
- File information.
- Preview when safely available.
- Download action.
- Related resources.
- Report action.
- Bookmark action for registered users.

### 4. Upload page

Use a clear multi-step or logically grouped form.

Include:

- File selection.
- Title.
- Description.
- Resource classification.
- Discipline.
- Specialty.
- Module.
- Level.
- Language.
- Related resources.
- Sharing permission declaration.

Avoid overwhelming users with unnecessary fields.

### 5. Teacher dashboard

Include:

- My publications.
- Drafts.
- Pending resources.
- Published resources.
- Rejected resources.
- Download statistics.
- Bookmarks.
- Profile settings.

### 6. Administration dashboard

Include:

- User management.
- Resource management.
- Moderation queue.
- Reports.
- Taxonomy management.
- Platform statistics.
- System configuration.

## Responsive design

Design mobile-first.

Test:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

Ensure upload forms, filters, tables, navigation, and document details remain usable on smaller screens.

## Accessibility

Follow WCAG 2.2 AA as a target.

Implement:

- Semantic HTML.
- Keyboard navigation.
- Visible focus states.
- Accessible labels.
- Sufficient contrast.
- Descriptive error messages.
- Accessible modal behavior.

---

# 11. INTERNATIONALIZATION

Use French as the initial interface language.

Prepare the architecture for Arabic.

Do not hard-code interface strings throughout components.

Use a translation system.

Requirements:

- Centralized translation dictionaries.
- Locale-aware formatting.
- Arabic RTL support.
- Proper text direction.
- Responsive layouts in RTL mode.
- Support French and Arabic resource metadata.

The application should not require a complete rewrite to add Arabic.

---

# 12. DATABASE DESIGN

Use a relational database.

Prefer PostgreSQL if the selected hosting platform supports it reliably within the intended budget.

Design a normalized schema.

Suggested entities:

- users
- teacher_profiles
- roles
- resources
- resource_types
- disciplines
- specialties
- modules
- levels
- languages
- resource_tags
- tags
- resource_relationships
- bookmarks
- download_events
- reports
- moderation_actions
- notifications
- audit_logs

Define:

- Primary keys.
- Foreign keys.
- Unique constraints.
- Indexes.
- Check constraints.
- Cascading behavior.
- Timestamps.
- Soft deletion where appropriate.

Use database migrations.

Never rely on manual production database changes.

Use transactions for operations that must succeed or fail together.

Avoid storing redundant information that can become inconsistent.

Use database constraints to protect important business rules.

## Database reliability

- Define backup strategy.
- Test restoration.
- Avoid destructive migrations without a recovery plan.
- Document migration procedures.
- Use connection pooling where appropriate.
- Handle connection failures gracefully.

Do not assume a free database provider offers automatic backups.

Verify its actual recovery capabilities.

---

# 13. AUTHENTICATION AND SECURITY

Treat security as a core architectural requirement.

Implement:

- Secure authentication.
- Password hashing through a maintained authentication library.
- Email verification where applicable.
- Password reset.
- Session expiration.
- Secure cookies.
- Server-side role checks.
- Rate limiting.
- Input validation.
- CSRF protection where applicable.
- XSS protection.
- SQL injection prevention.
- Appropriate security headers.
- Secure secret management.

Use a trusted authentication provider or a well-maintained authentication framework.

Do not implement cryptography manually.

## Privacy

- Do not expose private email addresses.
- Do not expose private training-center details by default.
- Collect only necessary user information.
- Avoid unnecessary tracking.
- Avoid retaining identifiable download histories longer than necessary.
- Provide account management and deletion procedures.

## Content protection

Provide mechanisms to report:

- Copyright infringement.
- Personal data exposure.
- Malware.
- Spam.
- Incorrect metadata.
- Other inappropriate content.

Require contributors to confirm that they have permission to share uploaded materials.

Provide a clear takedown workflow.

---

# 14. PERFORMANCE AND SCALABILITY

The application must perform well on limited infrastructure.

## Frontend optimization

- Code splitting.
- Lazy loading.
- Optimized images.
- Minimal dependencies.
- Efficient component rendering.
- Avoid unnecessary client-side JavaScript.
- Cache static assets.
- Avoid loading document previews before they are needed.

## Backend optimization

- Efficient database queries.
- Appropriate indexing.
- Pagination.
- Avoid N+1 queries.
- Avoid unnecessary API requests.
- Apply request-size limits.
- Use caching selectively.

## Caching

Use caching for suitable public data:

- Resource categories.
- Discipline lists.
- Public resource metadata.
- Public static content.

Never cache private user data or authorization-sensitive responses in a shared public cache.

Implement cache invalidation when resources are updated, removed, or unpublished.

## Scalability

Design for gradual growth:

Stage 1: Hundreds of teachers and a small resource library.

Stage 2: Thousands of teachers and a larger document collection.

Stage 3: Significant traffic, large storage requirements, and more advanced search.

Do not optimize prematurely for millions of users.

However, avoid architectural decisions that would make future scaling unnecessarily difficult.

---

# 15. FREE-TIER-FIRST DEPLOYMENT STRATEGY

The initial production deployment should minimize recurring costs.

Prefer services with genuinely usable free tiers.

Investigate current official documentation before making provider recommendations.

Evaluate at least:

- Frontend hosting.
- API/backend hosting.
- Database hosting.
- File storage.
- Authentication.
- Email delivery.
- DNS and HTTPS.
- Monitoring.

Create a comparison table with:

| Criterion | Requirement |
|---|---|
| Initial cost | Prefer zero |
| Commercial use | Must be permitted for intended use |
| Database | Reliable relational storage |
| File storage | Suitable for educational documents |
| Bandwidth | Sufficient for initial usage |
| Custom domain | Prefer supported |
| HTTPS | Required |
| Backups | Document actual availability |
| Migration | Avoid provider lock-in |
| Maintenance | Minimal operational burden |

## Deployment architecture

Keep frontend, backend, database, and file storage logically separated.

Use environment variables for all environment-specific configuration.

Maintain separate development and production configurations.

Never commit secrets.

Use GitHub Actions or provider-native CI/CD where practical.

Deployment must include:

1. Automated build.
2. Automated tests.
3. Type checking.
4. Linting.
5. Migration validation.
6. Deployment.
7. Basic smoke tests.

Do not automatically deploy untested changes to production.

## Free-tier limitations

Do not hide infrastructure limitations.

Document:

- Monthly quotas.
- Storage ceilings.
- Bandwidth restrictions.
- Inactivity policies.
- Database suspension risks.
- Backup limitations.
- Email delivery restrictions.
- Maximum execution times.

Define warning thresholds and a migration strategy before quotas become critical.

Do not introduce paid services without explaining why they are needed.

---

# 16. RELIABILITY AND ERROR HANDLING

Implement predictable failure handling.

Every important operation should have:

- Loading state.
- Success state.
- Failure state.
- Retry behavior where safe.
- Clear user-facing error messages.

Examples:

- Failed upload.
- Failed database request.
- Expired session.
- Missing resource.
- Unauthorized download.
- Failed document preview.
- Network interruption.

Do not silently swallow errors.

Use structured logging.

Never expose internal stack traces or secrets to end users.

Implement safe retry behavior.

Avoid duplicate resource creation when a user retries an interrupted request.

Use idempotency mechanisms for important operations where appropriate.

---

# 17. BACKUPS AND DATA RECOVERY

Data integrity is critical.

Document:

- Database backup strategy.
- Uploaded file backup strategy.
- Backup retention.
- Recovery procedure.
- Restoration testing.

Remember that database backups and document backups are separate concerns.

Do not assume that a provider's free tier includes backups.

If automatic backups are unavailable, implement a practical export and backup strategy that fits the budget.

Document recovery point and recovery time expectations.

Never delete original files before confirming that replacement uploads have succeeded.

---

# 18. TESTING AND QUALITY ASSURANCE

Testing is mandatory.

Implement several testing levels.

## Unit tests

Test:

- Validation.
- Permissions.
- Resource status transitions.
- File metadata handling.
- Search filters.
- Business rules.

## Integration tests

Test:

- Authentication.
- Database operations.
- Upload workflow.
- Download authorization.
- Resource relationships.
- Moderation workflow.

## End-to-end tests

Test complete user journeys.

### Teacher journey

1. Register.
2. Log in.
3. Complete profile.
4. Upload a course.
5. Publish or submit for review.
6. Edit the resource.
7. View its statistics.

### Visitor journey

1. Open homepage.
2. Search for Hydraulique.
3. Filter by Cours.
4. Open resource details.
5. Preview or download according to access policy.

### Moderator journey

1. Log in.
2. Open moderation queue.
3. Review a reported document.
4. Resolve the report.
5. Verify that the resource status is updated.

### Security tests

Verify that:

- Users cannot modify other users' resources.
- Private documents cannot be accessed through predictable URLs.
- Unpublished resources do not appear in public search.
- Unauthorized users cannot access administration endpoints.
- Upload validation cannot be bypassed.
- Rate limits are effective.

Never consider a feature complete simply because the interface renders correctly.

---

# 19. DEVELOPMENT WORKFLOW

Work in clearly defined phases.

Do not attempt to implement the whole application in one massive coding operation.

## Phase 1 — Discovery and architecture

Deliver:

- Requirements analysis.
- Technology comparison.
- Stack recommendation.
- Database schema.
- Architecture diagram.
- Deployment proposal.
- Initial risk assessment.

Wait for approval of major architectural choices before committing to an expensive or difficult-to-reverse decision.

## Phase 2 — Foundation

Implement:

- Project setup.
- Design system.
- Application routing.
- Database integration.
- Authentication.
- Role management.
- Environment configuration.
- Initial automated tests.

## Phase 3 — Core marketplace

Implement:

- Resource creation.
- Resource editing.
- Upload and storage.
- Resource catalogue.
- Search and filters.
- Resource detail pages.
- Related documents.
- Download functionality.

## Phase 4 — Teacher experience

Implement:

- Teacher profiles.
- Dashboard.
- Bookmarks.
- Publication management.
- Resource statistics.

## Phase 5 — Moderation

Implement:

- Reporting.
- Moderation queue.
- Admin dashboard.
- Resource approval and rejection.
- Audit history.

## Phase 6 — Optimization

Implement:

- Performance improvements.
- Caching.
- Accessibility.
- Security hardening.
- Responsive testing.
- Error monitoring.
- Backup procedures.

## Phase 7 — Production deployment

Prepare:

- Production environment.
- Environment variables.
- Database migrations.
- Storage configuration.
- Domain and HTTPS.
- CI/CD.
- Smoke tests.
- Deployment documentation.
- Recovery instructions.

At the end of each phase:

1. Run tests.
2. Fix regressions.
3. Update documentation.
4. Update TODO.md.
5. Update CHANGELOG.md.
6. Record important decisions in DECISIONS.md.
7. Summarize completed work and remaining risks.

---

# 20. AI CODING AGENT RULES

These instructions apply throughout development.

## Before modifying files

- Understand the relevant existing code.
- Check related modules.
- Inspect dependencies.
- Identify potential regressions.
- Plan the change.

## While implementing

- Use TypeScript strictly if TypeScript is selected.
- Avoid `any` unless justified.
- Avoid unnecessary dependencies.
- Follow consistent naming conventions.
- Keep code modular.
- Use reusable components.
- Validate data at system boundaries.
- Keep secrets outside the repository.
- Do not duplicate existing functionality.
- Do not leave unfinished placeholder implementations presented as complete features.

## After implementing

- Run relevant tests.
- Run linting.
- Run type checking.
- Check production build.
- Inspect error logs.
- Update documentation.
- Explain any known limitations.

## Dependency management

Before adding a dependency:

1. Check whether existing tools already provide the functionality.
2. Evaluate maintenance activity.
3. Check licensing.
4. Check security history.
5. Consider bundle size and operational cost.
6. Prefer established, lightweight libraries.

Avoid introducing large frameworks for minor functionality.

## Git workflow

Use meaningful commits.

Keep changes focused.

Never commit:

- `.env` files.
- API keys.
- Passwords.
- Private user data.
- Production database credentials.
- Uploaded educational documents without explicit authorization.

Use `.env.example` for configuration documentation.

---

# 21. DOCUMENTATION REQUIREMENTS

Maintain the following files throughout development:

- AGENTS.md
- README.md
- ARCHITECTURE.md
- TODO.md
- DECISIONS.md
- TESTING.md
- SECURITY.md
- CHANGELOG.md

Create additional documentation when justified:

- DATABASE.md
- API.md
- DEPLOYMENT.md
- CONTRIBUTING.md
- BACKUP_AND_RECOVERY.md

Documentation must reflect the actual implementation.

Do not document features that have not been implemented as if they were operational.

---

# 22. FINAL ACCEPTANCE CRITERIA

The initial production release must satisfy these conditions:

### Functionality
- Teachers can register and authenticate.
- Teachers can publish educational documents.
- Resources can be classified and searched.
- Teachers can manage their own resources.
- Related examinations and corrections can be linked.
- Users can access resources according to the platform's access policy.
- Moderators can handle reports.

### Security
- Server-side authorization works.
- Uploaded documents are validated.
- Private resources remain private.
- Secrets are not exposed.
- Administrative operations are protected.
- Reporting and takedown procedures exist.

### Reliability
- Database constraints protect important relationships.
- Errors are handled consistently.
- Failed operations do not silently corrupt data.
- Backups and recovery procedures are documented.
- Critical workflows have automated tests.

### Maintainability
- The codebase has a documented architecture.
- Business logic is separated from presentation.
- Database migrations are maintained.
- Dependencies are controlled.
- Development instructions are documented.

### Performance
- Search is indexed and paginated.
- File downloads do not unnecessarily load entire documents into application memory.
- The frontend is responsive.
- Unnecessary requests and dependencies are avoided.

### Infrastructure
- The application is deployable on the selected free-tier services.
- Free-tier limitations are documented.
- No mandatory paid infrastructure is introduced without justification.
- A future migration path exists.

---

# 23. FIRST RESPONSE REQUIRED FROM YOU

Do not start implementing the application immediately.

First, inspect the repository and documentation.

Then produce a detailed technical proposal containing:

1. Recommended technology stack.
2. Comparison of at least two viable hosting architectures.
3. Estimated initial infrastructure cost.
4. Current free-tier limitations and potential risks.
5. Database schema and entity relationships.
6. Application architecture.
7. Authentication and authorization strategy.
8. File upload and storage strategy.
9. Search implementation.
10. Security architecture.
11. Testing strategy.
12. Deployment and backup strategy.
13. Development phases and milestones.
14. Important unresolved product decisions.

Distinguish verified provider capabilities from assumptions.

Clearly identify any service that might incur costs as usage increases.

Prioritize a solution that one developer can build, deploy, and maintain without dedicated DevOps infrastructure.

After presenting the proposal, wait for my approval of the major technology and architecture decisions.

**The ultimate objective: build a professional, dependable educational marketplace that starts economically, remains maintainable as the project grows, and can migrate to stronger infrastructure without requiring a complete rewrite.**