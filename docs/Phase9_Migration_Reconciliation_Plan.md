# Phase 9 Migration Reconciliation Plan

## Current State
- `prisma/schema.prisma` contains all Phase 3–9 models (`FollowUpTask`, `Quotation`, `QuotationItem`, `QuotationSequence`, `QuotationActivity`, `CommunicationRecord`, `CommunicationTemplate`, `CustomerEquipment`, `Sale`, `SaleItem`, `SalePayment`, `SaleActivity`, `CustomerLifecycle`, `PrivacyRequest`, etc.).
- Historical schema changes were previously applied to development/production databases via `prisma db push`.

## Safe Reconciliation Procedure (Non-Destructive)
1. **Never** run `prisma migrate reset` or `prisma db push --force-reset` on production Neon PostgreSQL.
2. Create an isolated Neon branch from production for dry-run verification.
3. Generate an additive baseline/reconciliation migration against the isolated branch using `prisma migrate diff` / `prisma migrate dev --create-only`.
4. Backfill `SalePayment.reversedPaymentId` only where unambiguous 1-to-1 reversal notes exist; leave ambiguous historical rows for manual owner review.
5. Verify `npx prisma migrate deploy` on the isolated branch, then run the full test suite before scheduling production deployment.
