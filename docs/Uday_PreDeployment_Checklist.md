# Uday Dairy Equipments — Pre-Deployment Checklist

## Completed
- [x] **Owner-approved business settings** (`1975`, `+91 9974396581`, `+91 9228157871`, both WhatsApp numbers, address, `Mon–Sat 10 AM–7 PM`, `Sunday: Holiday`, `GSTIN: 24AADFU1188L1ZX`, public email hidden) updated idempotently in `SiteSettings`.
- [x] **Gujarati (`/gu`) localization** implemented and approved with `EN | ગુજ` switcher.
- [x] **Netlify configuration** (`netlify.toml`) prepared for `udaydairyequipments.netlify.app`.
- [x] **`.gitignore` verified**: `.env`, `.env.local`, `node_modules/`, `.next/`, `*.zip` excluded.
- [x] **Automated checks**: `prisma validate`, `typecheck`, `lint`, `vitest` (13/13), and `next build` verified.

## Owner Action Required (Manual Dashboard / Security)
- [ ] **GitHub Account Unflag / Push**: Resolve the `ONLYCAKE` GitHub account flag at `support.github.com` (or push to an unflagged repository).
- [ ] **Rotate Neon PostgreSQL password** in Neon Console and update `DATABASE_URL` in Netlify.
- [ ] **Rotate Cloudinary API Secret** in Cloudinary Dashboard and update `CLOUDINARY_API_SECRET` in Netlify.
- [ ] **Rotate Resend API Key** in Resend Dashboard and update `RESEND_API_KEY` in Netlify.
- [ ] **Change Owner Admin Password**: Log in to `/admin/users` or run `npm run owner:bootstrap` with a new production password before launch.

## Deployment Action Required (Netlify Setup)
- [ ] Set `AUTH_SECRET` and `INTERNAL_SCHEDULER_SECRET` in Netlify Environment Variables (generate fresh values with `openssl rand -base64 32`).
- [ ] Set `AUTH_URL="https://udaydairyequipments.netlify.app"` and `NEXT_PUBLIC_SITE_URL="https://udaydairyequipments.netlify.app"` in Netlify.
- [ ] Set `MEDIA_STORAGE_PROVIDER="cloudinary"` and `NOTIFICATION_PROVIDER="resend"` in Netlify.
- [ ] Run `npx prisma migrate deploy` against the production database.
- [ ] Run a final smoke test on the deployed `https://udaydairyequipments.netlify.app` URL.

## Deferred
- [ ] **Custom Resend sending domain & customer acknowledgement emails**: Deferred while using the free `udaydairyequipments.netlify.app` subdomain.
