# Uday Dairy Equipments — Senior QA, Architecture & Security Review (`main` branch)
**Date:** 30 December 2026  
**Scope:** Full-stack audit of `main` (`75078e6`) across forms, APIs, auth, database, storage, notifications, and frontend UX.

---

## 1. Executive Summary
The application is a well-structured Next.js 15 App Router modular monolith backed by Prisma + Neon PostgreSQL, Auth.js v5, Cloudinary, and Resend. Core enquiry flows, role-based access control, idempotency, and media/email integrations are operational. Below are the remaining **bugs, security hardening opportunities, and form validation gaps** identified during this review.

---

## 2. Findings by Severity

### High / P1
1. **Unverified `AdminEnquiryDetail` PATCH body**:
   - **Where:** `src/app/api/v1/admin/enquiries/[id]/route.ts`
   - **Issue:** `PATCH` reads `body.nextFollowUpAt`, `body.offlineQuoteReference`, and `body.outcomeReason` without a strict Zod schema; an invalid date string in `nextFollowUpAt` can throw an unhandled `Invalid Date` Prisma error (`500`).
   - **Fix:** Validate `PATCH` payload with a strict Zod schema (`z.string().datetime().nullable().optional()`).

2. **Public Rate Limiter Race & No Expired Bucket Cleanup**:
   - **Where:** `src/server/rate-limit/index.ts`
   - **Issue:** Uses `findUnique` followed by `upsert`/`update` (non-atomic under high concurrency) and never prunes expired `RateLimitBucket` rows.
   - **Fix:** Use a single atomic SQL `INSERT ... ON CONFLICT DO UPDATE` or transaction, and periodically prune `expiresAt < NOW()`.

3. **Wholesale Form UI Single-Item Limitation**:
   - **Where:** `src/components/enquiry/EnquiryForm.tsx`
   - **Issue:** Backend `wholesaleEnquirySchema` supports up to 20 itemized lines (`items[]`), but `EnquiryForm.tsx` only submits a single `wholesaleQty` item and silently floors fractional quantities (`Math.floor(qtyNum)`).
   - **Fix:** Reject non-integer quantities in the UI (`step="1"`) and optionally add a multi-item row builder.

### Medium / P2
4. **Admin Product Editor Missing Spec/Category/Brand UI**:
   - **Where:** `src/components/admin/AdminProductEditor.tsx`
   - **Issue:** API `PATCH /api/v1/admin/products/[id]` supports `specs[]`, `categoryId`, `brandId`, `capacityValue`, `capacityUnit`, and `driveType`, but the UI only exposes `nameEn`, `model`, `summaryEn`, and `descriptionEn`.
5. **Admin Enquiries List Missing Search, Filter & Pagination UI**:
   - **Where:** `src/app/admin/(protected)/enquiries/page.tsx`
   - **Issue:** Server component renders latest 50 enquiries; `/api/v1/admin/enquiries` already supports `q`, `status`, `type`, `page`, and `limit`, which should be wired to UI controls.
6. **Gujarati `EnquiryForm` Error Messages**:
   - **Where:** `src/server/validation/enquiry.ts` & `src/components/enquiry/EnquiryForm.tsx`
   - **Issue:** Server Zod validation messages are returned in English even when submitted from `/gu/*` pages.
7. **Missing `csp` Header in `next.config.ts`**:
   - **Where:** `next.config.ts`
   - **Issue:** `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy` are set, but `Content-Security-Policy` is not yet configured.

---

## 3. Verified Strengths
- **No E-Commerce Leakage**: Zero public prices, cart, checkout, or payment routes.
- **Auth & RBAC**: Every `/api/v1/admin/*` route rechecks `User.active` and `User.role` (`OWNER` vs `STAFF`) in PostgreSQL; `STAFF` is strictly scoped to `assignedToId`.
- **Idempotency & Concurrency**: Recursive `canonicalize()` in `hashPayload()` + `P2002` unique-constraint replay/`409` handling.
- **File Upload Security**: Magic-byte validation (`JPEG`/`PNG`/`WebP` only), 5 MB limit, signed Cloudinary upload, production guard against `local` storage.
- **CSV Formula Injection**: `escapeCsvCell` prefixes leading-whitespace and formula characters (`=`, `+`, `-`, `@`, `\t`, `\r`).
