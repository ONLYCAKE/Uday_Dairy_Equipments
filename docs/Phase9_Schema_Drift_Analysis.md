# Phase 9 Schema Drift Analysis (Read-Only Inspection)

- **Database Endpoint (password redacted)**: `ep-weathered-frog-bfsu2ooy-pooler.c-5.us-west-2.aws.neon.tech` (`phase9-testing`)
- **Prisma CLI Version**: `6.5.0`
- **Committed Migrations**: `1` (`20261230084623_init`)
- **Migrate Status Result**: `Database schema is up to date!` (false positive regarding schema parity, because Phases 3–8C were applied via `prisma db push` without migration files)

## Three-Way Schema Comparison

1. **Committed Migration (`20261230084623_init`)**: Contains only the initial Phase 1–2 schema.
2. **Actual `phase9-testing` Database**: Contains Phases 3–8C models (`FollowUpTask`, `Quotation`, `QuotationItem`, `QuotationSequence`, `QuotationActivity`, `CommunicationRecord`, `CommunicationTemplate`, `CustomerEquipment`, `ServiceRequest`, `Sale`, `SaleItem`, `SalePayment`, `SaleActivity`, etc.) applied via `prisma db push`.
3. **Latest `prisma/schema.prisma`**: Adds Phase 9 Batch A & B fields on top of Phases 3–8C.

## Missing Objects on `phase9-testing` (from `prisma migrate diff`)

- **Enum**: `CustomerLifecycle` (`ACTIVE`, `INACTIVE`, `ARCHIVED`)
- **Customer columns**: `archivedAt` (`TIMESTAMP(3)`), `archivedReason` (`TEXT`), `lifecycleStatus` (`CustomerLifecycle NOT NULL DEFAULT 'ACTIVE'`), `mergedIntoId` (`TEXT`)
- **SalePayment columns**: `idempotencyKey` (`TEXT`), `reversedPaymentId` (`TEXT`)
- **Unique Indexes**: `SalePayment_idempotencyKey_key`, `SalePayment_reversedPaymentId_key`

## Data Compatibility & Safety

- All missing columns are either nullable (`archivedAt`, `archivedReason`, `mergedIntoId`, `idempotencyKey`, `reversedPaymentId`) or have a safe default (`lifecycleStatus` defaults to `'ACTIVE'`).
- No `DROP TABLE`, `DROP COLUMN`, `TRUNCATE`, or destructive type conversions are required.
- Proposed SQL is saved in `docs/phase9_proposed_migration.sql` (not executed).
