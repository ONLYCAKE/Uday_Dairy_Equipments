# Uday Dairy Equipments — Digital Showroom & Enquiry CRM

Production-oriented, enquiry-based full-stack business website for **Uday Dairy Equipments** (Ahmedabad, Gujarat), built with Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL, Prisma, and Auth.js.

## Key Business Rules
- **Enquiry-only showroom**: No public prices, shopping cart, checkout, or payment gateways.
- **Verified content policy**: Unverified product specs, GSTIN, WhatsApp, and business hours remain unpublished/hidden until verified by the owner in Admin Settings.
- **Private assets**: Raw `assets/` (including `gst.jpg` and `uday-dairy-equipments.pdf`) are kept outside `public/`. Only approved brand/history assets are in `public/brand/`.

## Prerequisites (Windows)
- Node.js 20+ (tested on v26.15.0)
- PostgreSQL 15+ (local installation, Docker Desktop, or managed PostgreSQL such as Neon)

## Windows PowerShell Setup

1. **Install dependencies**:
   ```powershell
   npm install
   ```

2. **Configure environment variables**:
   ```powershell
   Copy-Item .env.example .env
   ```
   Edit `.env` and set `DATABASE_URL`, `AUTH_SECRET`, and `INTERNAL_SCHEDULER_SECRET`.

3. **Optional: Start local PostgreSQL & Mailpit with Docker**:
   ```powershell
   docker compose up -d
   ```

4. **Generate Prisma client, run migrations, and seed draft catalogue**:
   ```powershell
   npx prisma generate
   npx prisma migrate dev --name init
   npm run db:seed
   ```

5. **Bootstrap the initial Owner account**:
   ```powershell
   $env:ADMIN_BOOTSTRAP_EMAIL="owner@udaydairy.example"
   $env:ADMIN_BOOTSTRAP_PASSWORD="YourStrongPassword123!"
   npm run owner:bootstrap
   ```

6. **Run development server**:
   ```powershell
   npm run dev
   ```
   Visit `http://localhost:3000` (public site) and `http://localhost:3000/admin/login` (admin portal).

## Verification Commands
- Typecheck: `npm run typecheck`
- Unit tests: `npm test`
- Production build: `npm run build`
