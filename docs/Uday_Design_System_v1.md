# Uday Dairy Equipments | UI/UX Design System v1.0
30 December 2026 • Approved direction: Modern Industrial + Premium Minimalist
Status: design baseline, not a deployed website. Product content and business operations require owner sign-off.

## 1. Business objective and scope
Build a Gujarat-first B2C/B2B digital showroom that generates qualified retail, wholesale and support enquiries. Preserve direct quotation, negotiation and relationship-based selling. No cart, public prices, checkout, online payments, consumer registration, or claims of stock or active manufacturing without confirmation.
Primary audiences: farmers, dairy owners, retailers and dealers. Design for users on lower-cost mobile phones and limited bandwidth. Lead qualification must be easy rather than mandatory account registration.
Use the supplied content inventory and image archive. The 2025 IndiaMART brochure is historical evidence, not proof of current stock; publish only reviewed products. Workshop photos represent historical manufacturing experience.

## 2. Brand tokens
| Semantic token | Value | Use |
|---|---|---|
| brand-primary | #153548 | header, hero, headings |
| brand-action | #16745B | primary enquiry buttons with white text |
| action-hover | #115E49 | primary hover/pressed |
| background | #F6F7F4 | warm section background |
| surface | #FFFFFF | cards, product galleries |
| accent | #C5A063 | restrained heritage accents; not small light-background text |
| text-primary | #172B36 | body copy |
| text-secondary | #52646C | supporting text |
| border | #DCE4E2 | dividers, card edges |
| input-border | #788C91 | form control outline |
| error | #A82D35 | validation |
| success | #166B51 | submission confirmation |
| focus | #005FCC | 3px outline offset 2px |
Primary green/white and navy/white must meet AA normal-text contrast; recheck final colors during development. Gold is decorative, with navy text if needed, not a white-text button. Never rely on color alone.
Fonts: Manrope 600/700 for English titles; Inter 400/500/600 body; Noto Sans Gujarati for Gujarati; fallback system sans-serif. Self-host where licenses permit; use language-specific subsets and font-display swap.
Typography (desktop / mobile; line height): H1 56/36, 1.12; H2 36/28, 1.2; H3 24/22, 1.3; body 16/16, 1.6; prominent lead 18/17, 1.5; secondary 14/14, 1.5; labels 14/14, 1.4; buttons 15/15, 1.3. Do not use tiny labels for customer-critical information. Gujarati line height 1.5 or higher; test longer translations.
Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 80, 96px. Card radius 12px, inputs and buttons 8px, main image 16px. Shadows minimal (0 4px 20px rgba(21,53,72,.08)); do not stack decorative shadows.
Motion: 150-200ms feedback, optional restrained entry transitions; reduced-motion mode; no auto-advancing carousels or scroll-blocking animation.

## 3. Layout system
Breakpoints: compact 320-639px, tablet 640-1023px, desktop 1024-1439px, wide 1440px+. Content max width 1280px; gutters 16px compact, 24px tablet, 40px desktop; grid 4/8/12 columns, gaps 16/24/24px. Test 320, 360, 390, 768, 1024, 1440. Product grid 1 column at 320-359, 2 at 360-767 if content fits, 2-3 tablet, 3-4 desktop. Never truncate necessary model identifiers. Header 76px desktop plus optional 34px contact strip; 64px mobile. Mobile contact bar 64px plus safe-area inset; page padding prevents overlap. Tap targets min 44x44px. Body no horizontal scrolling. Avoid sticky bars covering form controls or cookie/privacy UI.
Images: use supplied original logo and real photographs with permission. Keep product proportions, contain fit on neutral background, 4:3 product image tiles. Use gallery thumbnails for actual matching model only. Do not alter/remove logos from third-party product images or claim supplier authorization. Use workshop photographs as historical heritage, not current facility illustrations. Do not publish the GST certificate image. Use optimized responsive sizes, AVIF/WebP where useful, lazy-load below fold; hero eager with reserved dimensions, meaningful alt text; no text baked into images.

## 4. Navigation and information architecture
Public header: logo/Home, Products (categories), About, Service & Support, Wholesale, Contact, language switch (English/Gujarati when available), Enquire. On narrow screens: logo, language switch, menu; all pages reachable via menu; sticky Call / WhatsApp (after number confirmed) / Enquire. Footer: contact, location, GSTIN owner-approved, category links, privacy, business hours once confirmed. No unverified credentials or badges.
Routes (proposed): /, /products, /products/[category], /products/[category]/[slug], /about, /wholesale, /service, /contact, /privacy. Gujarati equivalents use /gu when complete. /admin/login and protected /admin routes excluded from public navigation and indexing.
Product taxonomy: cream-separators, valonas-churners, milk-analysers, milk-cans-handling, processing-equipment, testing-accessories. Cross-link related compatible items only after review. Separate milk testing and analysis as appropriate. Include other dairy equipment via reviewed catalogue.

## 5. Page blueprints and acceptance criteria
### Home
Desktop: contact strip > navbar > split hero (6/6 columns, actual separator image on right) > three concise trust pillars > three priority product categories > remaining categories > featured reviewed products if available > history with authentic workshop photo > wholesale/service split > contact CTA > footer.
Mobile: stack hero copy + CTA before image; 2-column category grid if feasible, 1-column at narrow widths. Primary CTA Explore Products, secondary Contact Us, header enquiry button. No slideshow. Draft headline “Dairy equipment. Decades of experience.” Intro: cream separators, valonas and milk analysers for farmers, dairies and wholesale buyers.
Acceptance: three priority categories are obvious, neither public price nor stock status invented, contact action within first screen or sticky bar. Use nearly five decades or "Since 1975" only after establishment confirmation.

### Product catalogue/category
Breadcrumb, title, concise category intro, search, category controls, result count, clear filters; cards: image, product name, only verified model/one or two specs, View Details, Enquire. Desktop left filter panel only when enough filterable data; mobile filter sheet with apply/clear, accessible focus and dismissal. Query state in URL; allow browser back restoring view; filter only known values (type, capacity, application, brand if confirmed); do not infer data from photos. Empty results: clear search or contact us. Missing photo: neutral labelled placeholder rather than mismatched picture. No results count unless calculated from real content.
Acceptance: search can match separator, cream separator, valona, analyser/analyzer (Gujarati synonyms after translation review); show clear loading, no results and error states; keyboard reachable.

### Product details
Breadcrumb; gallery 6 columns / info 6 columns; category, name, short description, verified specifications, Request Quotation, Call; WhatsApp only after confirmation. Mobile: title, gallery, highlights, CTA, accordions for specifications/applications/support, related products. Desktop: main CTA visible without excessive scrolling; table with labelled unit values; no unknown values as facts. Product-specific enquiry prefilled from canonical product ID; transparent if no stock confirmation. Quote request does not promise availability.
Acceptance: title, photo and SKU match, correct model and capacity, accessible gallery, no public price, no unsupported warranty claims.

### Wholesale
Headline “Equipment enquiries for retailers and dairy businesses”; categories, clear explanation of quotation process, optional quantity and business name, contact. No discounts/territory/credit terms unless confirmed. CTA Wholesale Enquiry. Route lead type = wholesale. Fields: name, phone, city/district, customer type, product(s), optional quantity/business name/requirements. No mandatory GSTIN for an enquiry.

### Service & Support
Describe actual scope only after owner review; enable an enquiry from any brand/model without promising service for it. Form: name, phone, city, product/model (optional), issue description; optional photo upload deferred unless secure storage and file safety approved. CTA Request Support. Do not claim guaranteed repair time, official brand service center or statewide service without evidence.

### About
Family business history, trading/supply focus, historic cream separator assembly experience, original historical photos with captions; no active factory claims. Include actual people/shop photos with permission, date/role only once confirmed. CTA Meet/Contact Team.

### Contact
Display +91 9974396581 and +91 9228157871 with separate accessible tel links. Address: 48/B, Vijay Plaza, 3, Dayanand Rd, in front of Eka Club, Ahmedabad, Gujarat 380022. GSTIN 24AADFU1188L1ZX (owner supplied; verify before publication). Google directions link with confirmed pin rather than loading expensive embedded map by default. Confirm hours/email/WhatsApp before showing. Contact CTA call or enquiry, not a cart.

## 6. Components and interaction states
| Component | Design rules | State set |
|---|---|---|
| Header/nav | Sticky only when unobtrusive; menu button labelled, active route | default, active, open, focus |
| Primary button | 48px height, 16-24px horizontal padding, green/white | normal, hover, focus, pressed, loading, disabled |
| Secondary button | same height, navy outline/text or white on navy | same |
| Tertiary link | descriptive text with affordance, underline on hover/focus | normal, visited, focus |
| Category card | real image, title, clear destination | default, hover, focus, empty image |
| Product card | image 4:3, verified details only, two distinct links/actions | normal, loading, missing photo, unavailable/error |
| Inputs | label above field, 48px min, clear help text; placeholder not label | normal, focused, invalid, disabled |
| Filter chips | text + clear state, 44px hit target, applied filter summary | inactive, selected, focus, disabled |
| Modal/drawer | close button, escape, focus trap/restore, labelled title | open, closed, loading |
| Alerts | icon + text, no color-only signal | info, warning, error, success |
| Mobile bar | three equally accessible contact actions; hide/adjust for keyboard | default, focus, disabled if channel unavailable |
Use icons consistently alongside text for critical actions. Enquire opens a dedicated form/page or accessible dialog; no fake buttons. Link calls and maps using verified destinations. Do not put inaccessible nested links inside a fully clickable card.
Forms: fields name, Indian mobile/alternate contact, city/district, product, customer type, optional requirement. Use clear local validation and server validation, allow paste and +91 formatting, don't reject legitimate landline/alternate routes blindly. Show errors inline and at form summary, preserve values. Anti-spam: server rate limiting, honeypot, accessible challenge if necessary; don't block human use unnecessarily. Privacy notice near submit. No marketing opt-in by default.

## 7. Customer journeys and system states
Retail: Google/referral → category or product → details → Enquire (product prefilled) / Call / WhatsApp → confirmation or phone/chat handoff → human follow-up → quote → offline sale.
Wholesale: home/nav → wholesale page → customer type + volume requirement → submit → assigned lead → contact → quotation → follow-up.
Service: product/footer → Service page → issue details → support request → human response. No automated promise of resolution.
Successful submitted enquiry: durable server save succeeds before displaying “Thank you. Your enquiry has been received.” Show reference and business contact; no response time promises unless approved. If notification fails after save, keep enquiry in admin and retry internally; never tell the user to resubmit successful lead. On failed save, show retry + call option, preserve input; prohibit duplicate clicks and idempotent retries. Calls/WhatsApp clicks are channel-intent events, not confirmed submitted enquiries.
WhatsApp message draft: “Hello Uday Dairy Equipments, I am interested in [reviewed product name]. Please share details and quotation.” User chooses to send. No personal info in analytics URL or unattended messaging. Hide WhatsApp until number confirmed.

## 8. Private admin UX
Login + role-based access; owner and sales roles as necessary. Dashboard: new, contacted, quote sent, converted, closed/lost, support pending; metrics calculated from actual DB; date filter, no fake counts. Pipeline: New → Contacted → Quotation Sent → Follow-up → Converted / Closed-Lost. Service uses separate New → In Progress → Resolved / Closed. Lead list search product/customer/city/date/status; detail: contact, source attribution, enquiry text, assigned staff, notes, change history. Export role-restricted CSV with injection-safe escaping. Product editor: title, category, slug, matching images/alt text, verified specs, visibility (draft/published/archived) and review date. Save draft, preview, publish; warn before destructive actions; no automatic publication of unreviewed data. No public pricing field required. Admin not public, protect endpoints; avoid public personal data, use appropriate retention, least-privilege access and backups. Clear empty/load/error states.

## 9. SEO, analytics, accessibility and performance handoff
SEO: unique page titles/descriptions, canonical, breadcrumb structured data, accurate Organization/LocalBusiness markup once verified, product schema only compliant properties (don't add fictitious offers/prices), sitemap only published public routes, language alternatives only complete translations; descriptive slugs/alt; 404 links to search; Google Business Profile consistency with owner contacts/address. Gujarat district pages only with actual service relevance and unique content; avoid doorway pages.
Analytics: track product_view, category_view, enquire_start, enquiry_submit_success, enquiry_submit_error, click_call, click_whatsapp, wholesale_submit_success, service_submit_success. Include categorical product ID/source only; do not include phone, names, message or full PII-bearing URLs. One success event per saved lead; tag source/referral when lawful, report qualified enquiries and sales conversion from CRM. Consent and privacy controls appropriate to deployment.
Accessibility: WCAG 2.2 AA design target, not compliance certification; contrast test, keyboard, focus, screen reader, plain language labels, 200% zoom, reduced motion, mobile reflow, Gujarati line wrapping, status announcements. Native HTML first.
Performance targets (at 75th percentile of real users after launch): LCP <=2.5s, INP <=200ms, CLS <=0.1; prototype not tested. Avoid heavy 3-D, lazy imagery, large carousels, unnecessary client JS; reserve image space.
QA: viewport matrix, slow mobile network, filters and back navigation, invalid/duplicate submissions, save and notification failures, keyboard/zoom, tel links/map pin, bilingual copy, admin permissions, actual lead persistence, analytics without PII, security review and published inventory review.

## 10. Implementation milestones / release gates
1. Finalize first 10-15 product/photo matches, actual specs and descriptions; confirm contacts, WhatsApp, hours, service scope, year and language translation. Design layouts/components from this baseline.
2. Public MVP: home, catalogue/category, product details, wholesale, support, about, contact, privacy; responsive and basic SEO. Real lead form with server storage and internal notification; hide unconfirmed channels.
3. Protected admin MVP: catalogue CRUD, publish states, lead pipeline/notes, export, access control. Check end-to-end data integrity.
4. QA and owner sign-off, launch only after configuration and review; confirm actual lead delivery, contact links and analytics.
5. Post-launch: Gujarati complete translation, dealer-specific enhancements and detailed content based on measured qualified enquiries. Avoid extra scope such as e-commerce, AI/chatbots or heavy comparison tools before evidence supports them.

## 11. Decisions and remaining dependencies
Approved direction: Modern Industrial + Premium Minimalist; enquiry-only website. Design choices made for review: specific colors/type scale/fonts, responsive breakpoints, page sequence, admin pipeline, proposed lead fields and CTA copy. User did not approve exact models or specifications, WhatsApp assignment, business hours, service coverage, email, GST verification, or publication of individual assets. Do not publish yet. Actual inventory, permission for third-party imagery and Gujarati translation are required before launch. The companion PDF is a static UI study using candidate photos supplied by the owner, not an interactive prototype or deployed website.
