# Phase 9 Migration Execution Plan

## Proposed Migration Sequence

1. **Phase 9 Additive Migration (`docs/phase9_proposed_migration.sql`)**:
   - Create `CustomerLifecycle` enum (`ACTIVE`, `INACTIVE`, `ARCHIVED`).
   - Add `archivedAt`, `archivedReason`, `lifecycleStatus` (default `'ACTIVE'`), and `mergedIntoId` to `"Customer"`.
   - Add `idempotencyKey` and `reversedPaymentId` to `"SalePayment"`.
   - Create unique indexes `SalePayment_idempotencyKey_key` and `SalePayment_reversedPaymentId_key`.
2. **Historical `db push` Reconciliation (Fresh DB Baseline)**:
   - On a disposable shadow/fresh database, generate a consolidated baseline migration from `prisma/schema.prisma` so fresh environments can bootstrap cleanly without `prisma db push`.
   - On existing databases (`phase9-testing` and production), apply only the additive Phase 9 SQL above—never run `prisma migrate reset`.

## Backfill & Rollback

- **Backfill**: `lifecycleStatus` defaults to `'ACTIVE'` automatically. Historical `SalePayment.reversedPaymentId` should only be backfilled where unambiguous 1-to-1 reversal notes exist; ambiguous rows remain `NULL` for manual owner review.
- **Backup & Rollback**: Take a Neon branch snapshot before executing any DDL. Rollback is dropping the two unique indexes, six additive columns, and `CustomerLifecycle` enum if needed.

## Proposed Commands for Later Execution (After Approval)

```powershell
# On phase9-testing (direct or pooled connection)
npx prisma db execute --file docs/phase9_proposed_migration.sql
```

## Pending Owner Decisions

- Approval to execute `docs/phase9_proposed_migration.sql` on `phase9-testing` and run the full Playwright E2E suite.
