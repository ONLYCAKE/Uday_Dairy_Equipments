# Uday Dairy Equipments — Pre-Deployment Checklist

## 1. Credential & Secret Rotation (Owner Required)
- [ ] Rotate Neon PostgreSQL password and update `DATABASE_URL` in hosting environment.
- [ ] Generate a new production `AUTH_SECRET` (`npx auth secret` or `openssl rand -base64 32`).
- [ ] Generate a new `INTERNAL_SCHEDULER_SECRET`.
- [ ] Rotate Cloudinary API Secret (`CLOUDINARY_API_SECRET`) and Resend API Key (`RESEND_API_KEY`).
- [ ] Change the initial owner password (`owner@udaydairy.example`) after first production login.
- [ ] Ensure `.env` and `.env.local` are **never** committed or deployed in source archives.

## 2. Production Environment Variables
- [ ] `DATABASE_URL` (Neon PostgreSQL pooled connection string with `sslmode=require`)
- [ ] `AUTH_SECRET`
- [ ] `AUTH_URL` (e.g. `https://udaydairyequipments.com`)
- [ ] `NEXT_PUBLIC_SITE_URL` (e.g. `https://udaydairyequipments.com`)
- [ ] `MEDIA_STORAGE_PROVIDER="cloudinary"`
- [ ] `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- [ ] `NOTIFICATION_PROVIDER="resend"`
- [ ] `RESEND_API_KEY`, `NOTIFICATION_FROM_EMAIL`, `NOTIFICATION_TO_EMAIL`
- [ ] `INTERNAL_SCHEDULER_SECRET`
- [ ] `NEXT_PUBLIC_CONFIRMED_WHATSAPP` (set only after owner confirms official WhatsApp number)

## 3. Database & Migrations
- [ ] Run `npx prisma migrate deploy` (non-destructive) against production database.
- [ ] Verify `UDE-P37` (Sulfuric Acid) remains `DRAFT` / unpublished.

## 4. Owner Content Sign-Off
- [x] Confirm WhatsApp numbers (`+91 9974396581`, `+91 9228157871`), business hours (`Mon-Sat 10 AM - 7 PM`, `Sun: Holiday`), GSTIN display (`24AADFU1188L1ZX`), and establishment year (`1975`) in `SiteSettings`.
- [x] Gujarati (`/gu`) content approved by owner (public email remains hidden).
- [ ] Verify Resend sending domain if customer acknowledgement emails are enabled in the future.
