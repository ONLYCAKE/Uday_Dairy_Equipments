# Phase 9 Remaining Blockers

1. **Isolated Neon Branch Migration & E2E Execution**
   - Production Neon database must not be modified or reset.
   - An isolated Neon branch is required to execute `prisma migrate deploy` and run the full Playwright E2E suite (`customer-offline-crm.spec.ts`, `quotation-crm.spec.ts`, `follow-up-crm.spec.ts`, `service-crm.spec.ts`, `sales-crm.spec.ts`) end-to-end against a live database.

2. **Manual Production Deployment**
   - Branch `feat/phase9-production-hardening` is intentionally not merged to `main` and not deployed to Netlify pending independent audit sign-off.
