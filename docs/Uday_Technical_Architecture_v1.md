# Uday Dairy Equipments — Technical Architecture v1.0
30 December 2026 | Proposed implementation baseline | Not implemented or deployed
Inputs: SRS v1.0, content inventory, approved Modern Industrial + Premium Minimalist design direction, design system and visual design pack. The owner requires every delivered feature to work end to end.

## 1. Scope and architecture decision
Use a modular monolith with Next.js App Router + TypeScript, Tailwind, shadcn/ui, Motion (minimal), PostgreSQL + Prisma, Zod, Auth.js, Vitest and Playwright. Deploy Node-compatible Next.js to Vercel or similar with managed PostgreSQL and object/media storage such as Cloudinary. Choose mutually compatible supported versions at implementation, lock dependencies, document version choices; no reliance on unspecified “latest”. Keep public paths server-rendered for indexability; use client components for interaction, server-only services/DAL for persistence, route handlers for browser API calls. Server components may call the same services directly instead of making internal HTTP requests. One repo and one authoritative DB; no separate API host needed at MVP scale. No public registrations, shopping cart, prices, checkout, payment, automated quotation, dealer portal, or ERP. Offline negotiated quotes and outcomes remain private.
Local development: Windows-compatible npm scripts; managed/dev PostgreSQL or optional Docker Compose, local media adapter backed by a persistent dev directory only, local email capture (Mailpit or equivalent). Do not use dev file storage in an ephemeral serverless production filesystem. Cloud storage adapter and notification adapter use explicitly configured credentials in production. Missing configuration = clear setup blocker or disabled optional channel, never simulated success. No production credentials in source.

## 2. Proposed repo layout
```
uday-dairy-equipments/
  README.md                 # prerequisites, Windows setup, deployment
  .env.example              # names, never secrets
  package.json
  package-lock.json
  next.config.ts
  tsconfig.json
  prisma/
    schema.prisma
    migrations/
    seed.ts                  # idempotent draft catalogue/category import
  scripts/
    import-assets.ts         # explicit reviewed mappings, safe extraction
    bootstrap-owner.ts      # private one-time CLI/protected provisioning
    verify-config.ts
  public/brand/             # approved public logo and static assets only
  content/
    source-inventory/       # internal review metadata; NEVER served publicly
    translations/           # reviewed EN/GU copy
  src/
    app/
      (public)/
        page.tsx
        products/page.tsx
        products/[category]/page.tsx
        products/[category]/[slug]/page.tsx
        about/page.tsx
        wholesale/page.tsx
        service/page.tsx
        contact/page.tsx
        guides/page.tsx
        guides/[slug]/page.tsx
        privacy/page.tsx
      gu/                   # localized equivalents; shared page components
      admin/
        login/page.tsx
        (protected)/
          layout.tsx
          page.tsx
          products/
          categories/
          brands/
          guides/
          enquiries/
          service/
          customers/
          settings/
          users/
        # each directory has real list/detail/create/edit pages as needed
      api/
        auth/[...nextauth]/route.ts
        v1/products/
        v1/categories/
        v1/enquiries/
        v1/admin/
        internal/notifications/route.ts
      layout.tsx
      not-found.tsx
      error.tsx
      sitemap.ts
      robots.ts
    components/
      ui/                   # reusable accessible native/shadcn primitives
      layout/
      catalogue/
      enquiry/
      admin/
    features/
      catalogue/
      enquiries/
      crm/
      content/
      media/
      settings/
      auth/
      analytics/
    server/
      db.ts
      dal/
      services/
      repositories/
      auth/
      validation/
      storage/
      notifications/
      rate-limit/
    lib/
      i18n/
      constants/
      utils/
    styles/
      globals.css
    auth.ts
  tests/
    unit/
    integration/
    e2e/
    fixtures/
  docs/
    architecture.md
    api.md
    acceptance-matrix.md
    operations.md
  .github/workflows/ci.yml
```
Pick and document framework-specific routing/auth filenames compatible with pinned version. Public group does not change URLs. Localized routes share view components and services. Protect ALL server reads/mutations independently of page redirects. Do not store raw archive, brochure or GST certificate under public/.

## 3. Data model (logical, not compiled schema)
Use UUID/CUID IDs, UTC timestamps (display Asia/Kolkata), createdAt/updatedAt, FK constraints, explicit indexes, unique slugs and references. Prisma schema and migrations must be implemented/tested; below is the design contract.
| Entity | Core fields | Constraints and purpose |
|---|---|---|
| User | id, name, email, passwordHash or approved identity provider, role OWNER/STAFF, active, timestamps | unique normalized email; no open registration; never serialize credentials |
| Auth/session entities | fields required by chosen Auth.js integration | compatible session strategy; database recheck active/role for sensitive actions |
| Category | id, slug, nameEn, nameGu?, descriptionEn/Gu?, parentId?, sortOrder, status | unique slug; forbid tree cycles; published parent required |
| Brand | id, name, slug, status | optional brand association, no implied dealership |
| Product | id, categoryId, brandId?, sku?, slug, nameEn/Gu?, model?, summaryEn/Gu?, descriptionEn/Gu?, driveType?, capacityValue?, capacityUnit?, application?, supportScope?, publicationStatus, availabilityNote?, sourceReview, reviewedAt?, reviewedBy?, publishedAt? | unique categoryId+slug; optional unique SKU; no price field; draft default |
| ProductSpec | id, productId, labelEn/Gu?, valueEn/Gu?, unit?, sortOrder, verified | no unknown/unchecked spec public |
| ProductMedia | id, productId, providerKey, url, altEn/Gu?, type, sortOrder, isApproved, source | unique provider key where appropriate; require approved matching photo or labelled placeholder |
| ProductRelation | productId, relatedId, relationshipType, verified | unique pair/type; no unsupported compatibility claims |
| Customer | id, name, normalizedPhone, district, buyerType?, businessName?, marketingConsent?, createdAt | index phone; review suggested duplicates; no automatic identity merging by name |
| Enquiry | id, reference, customerId, type RETAIL/WHOLESALE/SERVICE/GENERAL, productId?, customerSnapshot fields, requirement, source, campaign?, idempotencyKey?, requestHash?, status, assignedTo?, nextFollowUpAt?, receiptNoticeVersion, consentAt, outcomeReason?, offlineQuoteReference?, createdAt | unique reference and idempotency key; service and sales status validated by type; store minimum contact snapshot |
| EnquiryItem | id, enquiryId, productId?, freeText?, quantity?, quantityUnit? | wholesale optional multiple lines; valid product or free text, positive quantity if specified |
| ServiceRequest | id, enquiryId, machineType?, brandModel?, issueText, resolution? | unique enquiryId; status authoritative on Enquiry, not duplicated |
| LeadActivity | id, enquiryId, actorId?, action, fromStatus?, toStatus?, note?, createdAt | append-only; server derives actor; status change + activity transaction |
| NotificationOutbox | id, enquiryId, channel, state, attempts, nextAttemptAt, lastErrorSanitized?, sentAt? | unique enquiry/channel/event; atomic create with lead; durable retries; no duplicate business lead |
| ContentPage/Guide | id, slug, titleEn/Gu?, bodyEn/Gu?, media?, publicationStatus, reviewedAt, revisedAt | safe sanitized content; hide draft guides/translations |
| SiteSettings | key, typedValue, verified, updatedBy, updatedAt | allowlisted public fields via DTO; secrets never in settings |
| AuditLog | id, actorId, action, entity, entityId, redactedMetadata, createdAt | owner-visible audit, no secrets or full sensitive message payload |
| RateLimitBucket | keyHash, windowStart, count, expiresAt | shared persistent atomic limiter or external shared rate limit service; purge expired buckets |

Relations: Category 1:N Product; Brand optional 1:N Product; Product 1:N Specs/Media; Customer 1:N Enquiry; Enquiry 1:N Items/Activities/Outbox; Enquiry 0:1 ServiceRequest; User 1:N assigned Enquiries/Activities; ProductRelation self-relation. References must survive archive (restrict hard-delete); archive is default, subject to actual privacy deletion/anonymization process. Index category/status, normalized keyword search (case-insensitive and aliases; evolve full-text later), enquiry type/status/date/source/assignee, follow-up timestamps. Search aliases include cream separator, valona, analyser/analyzer and reviewed Gujarati terms. Cursors or capped page-based pagination with stable ordering. Transactions enforce create lead + activity + notification outbox; test concurrent duplicate requests. Do not seed synthetic production leads, metrics or active staff passwords.

## 4. API contract
Prefix /api/v1. JSON response conventions: success {data, meta?}; error {error:{code,message,fields?,requestId?}}. HTTP 200/201 success, 400 validation, 401 unauthenticated, 403 forbidden, 404 unavailable/not accessible (where appropriate), 409 conflict/idempotency misuse, 429 rate limit, 500 sanitized error. Cap pagination (e.g. 24 default, 100 maximum); validate sort/filter enums, slug lengths, IDs and all payloads. Enforce objects/role server-side. Never leak internal fields. Auth endpoints are supplied by chosen Auth.js integration.
| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | /categories | public | published categories only |
| GET | /products | public | q, category, type, brand, verified capacity filters, sort, page |
| GET | /products/[category]/[slug] | public | published, verified DTO with media/specs/related |
| POST | /enquiries | public | retail, wholesale, general or service lead, idempotency |
| GET | /admin/dashboard | owner/staff scoped | aggregate real DB data, dates and permissions |
| GET, POST | /admin/categories | owner | list/create category |
| GET, PATCH | /admin/categories/[id] | owner | edit/archive/publish, validate dependencies |
| GET, POST | /admin/brands | owner | list/create brand |
| GET, PATCH | /admin/brands/[id] | owner | edit/archive brand |
| GET, POST | /admin/products | owner | list all incl drafts, create draft |
| GET, PATCH | /admin/products/[id] | owner | edit, archive; transactional specs/media ordering |
| POST | /admin/products/[id]/publish | owner | validate approval, publish and invalidate cache |
| POST | /admin/products/[id]/media | owner | authorize validated upload, persist metadata |
| PATCH, DELETE | /admin/products/[id]/media/[mediaId] | owner | edit alt/order/approval; remove reference safely |
| GET, POST | /admin/enquiries | scoped staff/owner | list/filter/paginate; create offline/IndiaMART lead |
| GET, PATCH | /admin/enquiries/[id] | assigned staff/owner | details; assign owner-only, change permitted status/follow-up |
| POST | /admin/enquiries/[id]/activities | assigned staff/owner | add follow-up note |
| GET | /admin/enquiries/export | owner | permission-scoped filtered CSV, formula-injection safe |
| GET, PATCH | /admin/service/[enquiryId] | assigned staff/owner | service request and resolution; shared pipeline state |
| GET | /admin/customers | scoped staff/owner | search directory |
| GET, PATCH | /admin/customers/[id] | scoped staff/owner | review/edit contact and history |
| POST | /admin/customers/merge | owner | explicit audited duplicate merge |
| GET, POST | /admin/guides | owner | draft guide management |
| GET, PATCH | /admin/guides/[id] | owner | review/publish/archive; sanitize |
| GET, PATCH | /admin/settings | owner | approved business contacts, languages, site content |
| GET, POST | /admin/users | owner | list/provision staff |
| PATCH | /admin/users/[id] | owner | role/active change; last active owner protection |
| POST | /api/internal/notifications | scheduler-only | retry pending outbox; authenticated, bounded batches |
Paths above omit /api/v1 except internal worker. Public read routes may instead be same-service server render where browser API unnecessary; if exposed route is specified, implement and test it. Do not expose public GET enquiry IDs or directory. Staff can view assigned/scoped leads only, no unauthorized reassignment/export/settings. Owner may access all. Owner-provisioning and password reset must work with chosen provider; never expose default credentials or public account registration.

## 5. Enquiry and publication business logic
POST public body discriminated by type: name, phone, city/district, productId optional, customerType optional, requirements optional for general/retail; wholesale item lines or requirement required; service issue required/model optional. Capture chosen privacy notice version and contact-purpose acknowledgment; marketing separate opt-in if actually needed. Normalize contact formats and do not reject viable alternate channels arbitrarily. Never blindly trust client product ID: only published product; if archived between selection/submission, ask user to refresh or submit general enquiry. Validate lengths, allowlist UTMs, do not record raw full URLs with personal data. Client creates random idempotency key per intended submission, reuses on retry; server compares canonical payload hash, same key/same payload returns existing reference, mismatched payload returns 409. Durable transaction creates/links customer only according to reviewed matching policy (avoid unsafe auto-merge), lead, items/service, status activity and optional notification job; commit before success. Server returns {reference}; no full PII. Retry after network timeout without duplicate lead. Error preserves form input. Notification failure after save retains lead and marks retry; email delivery may be at-least-once unless provider supports idempotency. Admin always shows saved lead. Phone and WhatsApp are tracked as intent only, not saved enquiries; user actually sends message. Never auto-send.
Sales status transitions: NEW -> CONTACTED -> QUOTED -> FOLLOW_UP -> WON/LOST/CLOSED; allow justified skips/reopen via explicit validated rule, reason and audit. Service: RECEIVED -> ASSESSED -> IN_PROGRESS/REFERRED -> RESOLVED/CLOSED. No invalid cross-type status. Follow-up due based on timestamp and open status. Dashboard: counts actual records by period/type/status, source, product and assigned user; distinguish all received, qualified (define via recorded qualification), actual quoted and won. No estimated revenue, synthetic counts or clicks-as-sales.
Catalogue: draft by default, validated dependent category/brand, reviewed photo mapping, spec verification, title/description, safe slug, alt text. Publishing changes public data and invalidates relevant list/detail/sitemap cache. Archive removes from public lists/search/detail (404 or documented redirect), retains historic references and lead reports. Do not publish an empty or mismatched claim; missing images use clearly labelled placeholder only with owner approval. Translations can publish only when reviewed; hide language switch for pages without localized counterpart or show honest fallback, no fabricated Gujarati content. Include guides when actually reviewed; no dead routes.

## 6. Security, privacy and resilience
Use established auth integration and modern adaptive password hashing if local credentials, protected CLI owner bootstrap without defaults, secure cookies and HTTPS; server-side authorization per operation and per object, recheck active role; no client-only access gates. Login rate-limit and lockout/backoff carefully; owner reset/provision documented and tested; prevent last owner deactivation. CSRF protection for cookie-authenticated mutations, allowed origin checks, validation, secure session handling, sanitized content, safe headers/CSP compatible with app, no unsafe HTML. Use ORM parameterized queries; no raw SQL interpolation. Only permitted upload types (JPEG/PNG/WebP), check file signatures and size, generated provider keys, authorization, no executable SVG/HTML; only approved images public; service attachments deferred. Restrict internal scheduler by secret and replay/concurrency protection. Do not log secrets/mobile numbers or raw PII. Store contacts privately, least privilege, audit sensitive changes; retention/deletion policy approved before launch; secure backups and restore test. Consult applicable privacy/legal requirements before deployment rather than claim compliance. Never expose .env, internal brochures, GST certificate, private admin APIs or internal source inventory.
Official implementation references reviewed: Next.js auth guide https://nextjs.org/docs/pages/guides/authentication (centralized DAL/DTO authorization guidance; use pinned App Router equivalent at implementation); Prisma production migration guide https://www.prisma.io/docs/orm/v7/prisma-client/deployment/deploy-database-changes-with-prisma-migrate (select matching version). Security acceptance tests include scoped/object authorization and upload restrictions; no claim of audited security.

## 7. Deployment and config
.env.example: DATABASE_URL; DIRECT_URL if selected Prisma provider requires it; AUTH_SECRET; AUTH_URL/site origin as required by pinned Auth.js; ADMIN_BOOTSTRAP_EMAIL (nonsecret example), storage provider selection and cloud credentials, private notification API key/from/to, scheduler secret, NEXT_PUBLIC_SITE_URL, verified business WhatsApp setting, analytics ID only if enabled. Do not put secrets in NEXT_PUBLIC_. Verify production config before deploying, no fallback mock. Use managed PostgreSQL, migrations in a dedicated release job (not concurrent app starts), backup before risky migration and test rollback/restore. Keep staging and production separated. Use version-pinned npm scripts: dev, build, start, lint, typecheck, test, test:integration, test:e2e, db:migrate:dev, db:migrate:deploy, db:seed, owner:bootstrap. CI: clean install, generate client, migrate test DB, lint/typecheck, unit+integration, build, Playwright, artifact test report. Production smoke test against approved test lead with explicit cleanup; no live customer messaging without setup/authorization.

## 8. Functional acceptance matrix
| Test | Evidence required |
|---|---|
| F01 navigation/404 | all enabled links pass crawl, no # placeholders; mobile menu works |
| F02 catalogue search | real seeded test DB; query and category/type filter, clear, pagination, URL/back, empty/error |
| F03 product detail | correct category+slug, approved photos/specs, draft/archived inaccessible |
| F04 CRUD | owner creates draft, edits, uploads image, publishes, public UI updates; archive removes, restart retains data |
| F05 retail submit | product prefill, valid form, DB lead/ref/activity/outbox, admin sees |
| F06 wholesale | quantity validation, multi-item/free text, actual DB |
| F07 service | issue required, correct service pipeline and notes |
| F08 validation | invalid IDs/phone/fields, malicious text, spam limit, field errors, no DB writes on invalid |
| F09 idempotency | retries and concurrent duplicate save one lead; wrong-payload key conflict |
| F10 failure handling | DB outage no fake success; notification fail lead survives; retry works in test adapter |
| F11 contact | actual owner telephone links; WhatsApp only confirmed number, encoded product text; map pin reviewed |
| F12 login/roles | unauthorized read/write 401/403, staff cannot read unassigned lead or change role, logout/disabled session |
| F13 lead management | filters, assign, valid status change/action history, notes, follow-up, offline lead |
| F14 customer | scoped history, explicit merge, no automatic destructive merge |
| F15 dashboard/export | counts reconcile with DB, scoped results, safe CSV, no fake metrics |
| F16 media | reject invalid/oversize, no unauthorized upload, persistent storage, alt/reorder/archive |
| F17 i18n | reviewed translations, route context, no incomplete fake switch, long Gujarati text fits |
| F18 accessibility | keyboard/focus, labels/errors, 200% zoom, reduced motion, contrast, screen-reader smoke |
| F19 responsive | 320/360/390/768/1024/1440 widths, no overflow, sticky controls don't hide form |
| F20 SEO/privacy | metadata, valid canonicals, sitemap published only, admin noindex, actual notice, no invented offer |
| F21 build/deploy | clean reproducible install, migrations, lint/typecheck/unit/integration/e2e/build, staging smoke, restore procedure |
Each test report records pass/fail/skipped + command, environment, observed result and blockers. No claim of “all working” without evidence. Use test DB and test notifications; never expose sample personal records in production. 
## 9. Phased implementation
A: repo/dependencies/DB migrations/owner login, adapter config and CI; B: catalogue admin/import plus publish-to-public vertical slice; C: full public pages and three enquiry paths, transactional persistence/outbox; D: CRM, customers, settings, staff, guides, dashboard/export and analytics; E: reviewed bilingual content, a11y/mobile, SEO, error/security/retry tests, staging; F: owner content and operational sign-off, deploy with real providers and smoke-test. No timeline guarantees. Implement testable vertical slices, not a UI-only batch. Stop only for missing credentials, approval or actual blocker; complete remaining independent work and document gaps.
## 10. Owner decisions before release
Confirm exact established year (1975 directory listing), WhatsApp number, email/notification recipients, hours, actual service/spares and warranty, delivery scope, permission to display GSTIN, actual map pin, which products/models/specs/images are verified/current, Gujarati translations, retention/privacy, hosting accounts and authorized staff. Product source zip has 40 images and 12-page 2025 historical brochure; 30 brochure products and 7 additional candidate entries/groups; never assume stock or active manufacturing from archive. Exact model-photo mapping must be reviewed; initial 10–20 approved products recommended. All unconfirmed features/content stay draft/hidden or clearly labelled. Technology, model details, endpoints and providers are proposed design decisions and have not been executed or tested.
