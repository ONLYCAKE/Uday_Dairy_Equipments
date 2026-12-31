# Uday Dairy Equipments — CRM Security Audit
**Date:** 30 December 2026  
**Branch:** `feat/phase2-redesign-reviews`

## 1. Implemented Security Controls
- **Authentication (`src/auth.ts`)**: `bcryptjs` (cost 12), normalized email login throttling (`5` attempts / `300s`), 8-hour JWT session, generic login failure.
- **Change Password (`src/app/api/v1/admin/account/password/route.ts`)**: Authenticated `POST` verifying current password, enforcing `10–72` char bcrypt bounds, and logging `PASSWORD_CHANGED` in `AuditLog`.
- **RBAC & IDOR (`src/server/auth/guards.ts`, `src/app/api/v1/admin/**`)**: Every admin route rechecks `User.active` and `User.role` in PostgreSQL; `STAFF` is strictly scoped to `assignedToId`. Last-active-owner deactivation is blocked.
- **Security Headers (`next.config.ts`)**: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `Content-Security-Policy-Report-Only`, and `Cache-Control: no-store, private` on `/admin/*` and `/api/v1/admin/*`.
- **Upload & CSV Safety**: Magic-byte validation (`JPEG`/`PNG`/`WebP`), 5 MB limit, signed Cloudinary uploads, and leading-whitespace CSV formula escaping.

## 2. Dependency Audit (`npm audit --omit=dev`)
- **Result**: 8 vulnerabilities reported (1 moderate, 5 high, 2 critical — including `sharp` and `zod <4.6.6` major-version bump).
- **Roadmap**: Plan `zod` v4 migration and `next` / `sharp` minor upgrades in a dedicated dependency PR with full E2E regression testing.

## 3. Remaining Risks & Owner Actions
- **TOTP 2FA**: Not yet implemented for `OWNER` login; recommended as a Phase 3 enhancement.
- **Production Secrets**: Ensure only rotated production credentials are stored in Netlify Environment Variables.
