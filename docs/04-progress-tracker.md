# Master Module & Task Progress Tracker

**Project:** Bilingual 3D Real-Life Security Services Platform, Smart Decision-Maker, Guard/Handler Portal & Video Training Academy
**Blueprint:** [`03-3d-smart-platform-plan.md`](03-3d-smart-platform-plan.md)
**Last Updated:** 2026-12-27

---

## 1. Overall Module Progress Summary

| Module | Name | Priority | Tasks Done / Total | Progress | Status |
|---|---|---|---|---|---|
| **M01** | Core Foundation, i18n & Security Baseline | P0 | 6 / 6 | 100% | Done |
| **M02** | Core Marketing & Services Showcase | P0 | 4 / 4 | 100% | Done |
| **M03** | Complete Static Sitemap & Trust Pages | P0 | 8 / 8 | 100% | Done |
| **M04** | 3D Real-Life Environments & Coverage Map | P1 | 8 / 8 | 100% | Done |
| **M05** | Smart Decision-Maker & Diagnostic Suite | P0 | 8 / 8 | 100% | Done |
| **M06** | Backend, Auth, Database & PDPO Compliance | P0 | 8 / 8 | 100% | Done |
| **M07** | Guard & Handler Profiles + Work History | P0 | 9 / 9 | 100% | Done |
| **M08** | Review, Ranking & Company Feedback Engine | P0 | 9 / 9 | 100% | Done |
| **M09** | Video Training Academy & LMS | P0 | 9 / 9 | 100% | Done |
| **M10** | Operations Intelligence, Forms & Launch QA | P1 | 4 / 8 | 50% | In Progress |
| **TOTAL** | **All Modules (M01–M10)** | — | **73 / 77** | **95%** | **In Progress** |

**Legend:** `[x]` Done · `[~]` In Progress · `[ ]` Todo · `[!]` Blocked

---

## 2. Detailed Task Tracker by Module

### M01 — Core Foundation, i18n & Security Baseline (100%)
- [x] **T-001** (`P0`) Next.js 16 App Router + TypeScript + Tailwind v4 scaffold (`package.json`, `tsconfig.json`)
- [x] **T-002** (`P0`) Bilingual routing `/bn` (default) & `/en` via `src/proxy.ts` and `src/i18n/*`
- [x] **T-003** (`P0`) Design tokens, Bangla typography (`Hind Siliguri` + `Inter`), and Jamdani/Kantha motifs (`src/app/globals.css`)
- [x] **T-004** (`P0`) Layout shell: `TopBar`, `Header`, `NavLinks`, `LangSwitcher`, `Footer`, `LicenceBlock`, `StickyActionBar`, `PreviewRibbon`
- [x] **T-005** (`P0`) Translation parity & Unicode Bengali hygiene check script (`scripts/check-content.mjs`)
- [x] **T-006** (`P0`) SEO alternates & sitemap configuration (`src/lib/seo.ts`)

### M02 — Core Marketing & Services Showcase (100%)
- [x] **T-007** (`P0`) Home page template (`Hero`, `TrustStrip`, `ServiceGrid`, `WhyUs`, `ProcessSteps`, `IndustryRow`, `LeadershipMessage`, `ClientsSection`, `CoverageSection`, `CareersTeaser`, `CTABand`)
- [x] **T-008** (`P0`) Services hub page (`src/app/[locale]/services/page.tsx`)
- [x] **T-009** (`P0`) Manned Guarding service detail page (`src/app/[locale]/services/[slug]/page.tsx`)
- [x] **T-010** (`P0`) Planned routes placeholder catch-all (`src/app/[locale]/[...slug]/page.tsx`)

---

### M03 — Complete Static Sitemap & Trust Pages (100%)
*Dependencies: M02 · Stories: US-01, US-07*
- [x] **T-011** (`P0`) Build remaining 5 Service detail pages (`factory-industrial`, `corporate-office`, `bank-atm`, `residential`, `event-security`) with bilingual dictionaries
- [x] **T-012** (`P0`) Build Industries hub (`/industries`) and 6 Industry detail pages (`rmg-garments`, `banking`, `corporate`, `real-estate`, `education`, `healthcare`)
- [x] **T-013** (`P0`) Build `/about`, `/about/licences`, and `/about/management` (MD message, retired-rank leadership cards, verifiable licence table)
- [x] **T-014** (`P0`) Build `/clients` and `/case-studies/[slug]` templates (consent-gated logos & anonymised case metrics)
- [x] **T-015** (`P0`) Build `/careers` and `/careers/apply-guard` (Bangla-first, fraud-warning banner, printable PDF link, zero-NID collection rule)
- [x] **T-016** (`P1`) Build `/faq`, `/news`, and `/news/[slug]` with `FAQPage` JSON-LD schema
- [x] **T-017** (`P0`) Build `/privacy` & `/terms` aligned with Bangladesh Personal Data Protection Ordinance 2025
- [x] **T-018** (`P1`) Add date-driven `FestiveBanner` (21 Feb solemn tribute, 26 Mar, 14 Apr, Eid-ul-Fitr/Azha holiday security CTA, Durga Puja, 16 Dec)

---

### M04 — 3D Real-Life Environments & Coverage Map (100%)
*Dependencies: M02 · Stories: US-01*
- [x] **T-019** (`P1`) Install & configure Three.js (`three`, `@types/three`) with shared WebGL viewport (`ThreeViewport.tsx`) & capability/reduced-motion 2D fallback (`src/lib/webgl.ts`)
- [x] **T-020** (`P1`) **3D-01 Hero Guard Post Diorama:** build real-life Bangladeshi entrance gate scene (booth, boom barrier, perimeter wall, male & female guard figures, floodlights) with interactive **Day / Night Shift Toggle**
- [x] **T-021** (`P1`) Replace `Hero.tsx` photo placeholder slot with `HeroGuardDiorama` (gracefully falling back to 2D blueprint on low-end/reduced-motion devices)
- [x] **T-022** (`P1`) **3D-02 Site-Type Explorer:** create switchable 3D architectural scenes (RMG Gate, Corporate Lobby, Bank/ATM Vestibule, Residential Gate) with clickable SOP hotspots on `/services`
- [x] **T-023** (`P1`) **3D-03 Bangladesh Coverage Map:** source official geoBoundaries ADM1 polygons (`src/data/bd-divisions.json`) for 8 divisions & render interactive 3D extruded map in `CoverageSection.tsx` & `/coverage`
- [x] **T-024** (`P2`) **3D-04 Guard Turnout & Equipment Inspector:** interactive 360° non-lethal uniform & gear viewer (QR badge, whistle/radio, torch, NFC tag, logbook) on `/services/[slug]`
- [x] **T-025** (`P1`) Optimize procedural PBR scenes & compact 32 KB BD division geometry for fast client rendering and clean GPU resource disposal
- [x] **T-026** (`P1`) Bilingual hotspot labels & keyboard/screen-reader accessibility controls (arrow-key checkpoint cycling + text summary panel)

---

### M05 — Smart Decision-Maker & Diagnostic Suite (100%)
*Dependencies: M03 · Stories: US-02, US-03, US-04*
- [x] **T-027** (`P0`) Build deterministic Deployment & Budget Rules Engine (`src/lib/decision-engine.ts`) calculating guard headcount, 8h vs 12h shift relief, supervisor ratio, female guard allocation, and BDT range
- [x] **T-028** (`P0`) Build interactive multi-step **Smart Security Needs Calculator** UI on `/quote` with live breakdown & Division → District → Thana cascading selector
- [x] **T-029** (`P1`) Implement **Proposal Brief Export** (printable/PDF summary + pre-filled WhatsApp message with calculated deployment plan)
- [x] **T-030** (`P0`) Build **Site Risk & Vulnerability Self-Audit** (`/tools/risk-audit`): 10-question bilingual diagnostic → 0–100 score + prioritized mitigation checklist
- [x] **T-031** (`P1`) Build **Eid / Holiday Surge & RMG Buyer-Audit Advisor** presets inside the calculator and `/industries/rmg-garments`
- [x] **T-032** (`P0`) Build public **Guard Badge / QR Authenticity Verifier** (`/verify` and `/verify/[badgeCode]`) showing active status, vetting badges, training seals, and handler contact
- [x] **T-033** (`P1`) Add Bangla/English unit tests for `decision-engine.ts` covering all 6 site types and edge cases (24/7 vs daytime, female search rules)
- [x] **T-034** (`P1`) Add `bn.json` / `en.json` keys for all decision-maker tools and pass `npm run check`

---

### M06 — Backend, Auth, Database & PDPO Compliance (100%)
*Dependencies: M01 · Stories: US-08, US-12, US-15*
- [x] **T-035** (`P0`) Define relational portal schema & persistent local repository store (`src/lib/portal-types.ts`, `src/lib/portal-store.ts`) ready for PostgreSQL cutover
- [x] **T-036** (`P0`) Implement Role-Based Access Control (RBAC) with 4 roles (`guard`, `handler`, `client`, `admin`) & HMAC-SHA256 signed HTTP-only cookie sessions (`src/lib/auth.ts`)
- [x] **T-037** (`P0`) Implement BD mobile (`+880 1XXX-XXXXXX`) + OTP preview login & role switcher API (`/api/auth/session/route.ts`) with rate limiting
- [x] **T-038** (`P0`) Enforce PDPO 2025 data-minimization & PII boundary (`src/lib/pdpo.ts`): strip raw/masked NID metadata from all non-admin DTOs
- [x] **T-039** (`P1`) Implement immutable audit log persistence (`appendAuditLog`) for logins, vetting updates, review moderation, appeals, and practical training sign-offs
- [x] **T-040** (`P0`) Seed realistic bilingual dataset (`src/data/portal-seed.ts`: guards, handlers, historical client deployments, company reviews, 5-track training modules)
- [x] **T-041** (`P1`) Build weighted rubric & composite ranking engine (`src/lib/ranking.ts`) alongside local persistence safeguards
- [x] **T-042** (`P0`) Set up API validation layer (`src/lib/validation.ts`) and auth/PDPO/ranking unit tests (`tests/portal-auth-pdpo.test.ts`)

---

### M07 — Guard & Handler Profiles + Work History (100%)
*Dependencies: M06 · Stories: US-06, US-07, US-08, US-12*
- [x] **T-043** (`P0`) Build Portal Shell (`/portal`) with role-aware navigation, bilingual header, and TopBar entrypoints
- [x] **T-044** (`P0`) Build **Guard Profile & Digital Career Passport** (`GuardPassportPanel.tsx`): badge QR, rank tier, attendance/punctuality, assigned handler, PDPO-safe vetting seals
- [x] **T-045** (`P0`) Build **Verified Work History Timeline** showing past company/site deployments, role, shift count, attendance %, completion status, handler sign-off
- [x] **T-046** (`P0`) Build **Handler Profile & Supervision Portfolio** (`HandlerOpsPanel`): rank/credentials, active sites, inspection SLA %, client retention, welfare pulse avg
- [x] **T-047** (`P0`) Build **Handler Field Operations Desk** (`/api/portal/inspections`): GPS-QR / NFC check-in log, shift period, turnout & logbook verification
- [x] **T-048** (`P0`) Build **Client Company Portal View** (via `/portal` client role): view deployed guards' PDPO-safe profiles, work history, and handler contact
- [x] **T-049** (`P1`) Build **Admin Operations View** (`AdminOpsPanel`): review moderation, appeal resolution, guard matching, and audit trail
- [x] **T-050** (`P1`) Implement printable **QR ID Card** action & link directly to `/verify/[badgeCode]` from Guard Career Passport
- [x] **T-051** (`P1`) Ensure 360px mobile usability and Bangla layout parity across all portal views

---

### M08 — Review, Ranking & Company Feedback Engine (100%)
*Dependencies: M07 · Stories: US-05, US-09, US-11, US-16*
- [x] **T-052** (`P0`) Implement **Weighted Ranking & Tier Engine** (`src/lib/ranking.ts`): 5-criteria rubric + composite weighting (Client 45% + Handler 35% + Training/Attendance 20%)
- [x] **T-053** (`P0`) Implement **Client Company Review Submission Form** (`ClientFeedbackPanel`) with live composite score recalculation
- [x] **T-054** (`P0`) Implement **Handler Field Inspection Rating & Review Flow** (`/api/portal/inspections` & `/api/portal/reviews`)
- [x] **T-055** (`P0`) Build **Previous Company Feedback Ledger** UI (`ReviewsFeedbackPanel`) on Guard Passport with 5-criteria breakdown & re-hire indicator
- [x] **T-056** (`P0`) Build **Operations Review Moderation Queue** (`/api/portal/reviews` PATCH) approving or flagging feedback
- [x] **T-057** (`P0`) Build **Guard Fairness & Rating Appeal Workflow**: guards submit disputes with context; admin resolves & recalculates rank
- [x] **T-058** (`P1`) Build **Handler Welfare Pulse** (`/api/portal/welfare`): anonymous guard feedback on handler fairness, relief timeliness, and respect
- [x] **T-059** (`P1`) Implement **Tier Promotion & Badge Rules** (`Trainee` → `Bronze` → `Silver` → `Gold` → `Platinum`) recalculated on every review/cert event
- [x] **T-060** (`P1`) Unit test weighted rubric math, composite score calculations, and PDPO boundaries (`tests/portal-auth-pdpo.test.ts`)

---

### M09 — Video Training Academy & LMS (100%)
*Dependencies: M06, M07 · Stories: US-10, US-13, US-14*
- [x] **T-061** (`P0`) Build public & authenticated **Training Academy** (`/training`) presenting the 5-track curriculum
- [x] **T-062** (`P0`) Build **LMS Course Catalog & Progress Dashboard** (`TrainingAcademyClient.tsx`) organized into Tracks `TR-1` through `TR-5`
- [x] **T-063** (`P0`) Build **Bangla-First Adaptive Lesson Player**: `360p` data-saver / `720p` HD toggle, Bangla/English subtitles, printable 1-page SOP sheet
- [x] **T-064** (`P0`) Implement **Active Attention Controls**: first-watch scrub-lock, watch-time tracking, and mid-video interactive pause checkpoint
- [x] **T-065** (`P0`) Build **Audio-Assisted Scenario Quiz Engine** (`/api/training/progress`): scenario MCQs with Bangla/English read-aloud (`speechSynthesis`) & 80% pass mark
- [x] **T-066** (`P0`) Build **Handler Practical Field Sign-Off Flow** (`/api/training/signoff`): Handler verifies field drill to issue full certification
- [x] **T-067** (`P0`) Build **Digital Training Certificate** generation (`CERT-TRx-xxxx`) & auto-recalculate Guard Composite Score + Rank Tier
- [x] **T-068** (`P1`) Implement **Remedial Video Auto-Assignment**: low protocol/conduct company reviews automatically queue refresher training modules
- [x] **T-069** (`P1`) Seed complete bilingual lessons, takeaways, checkpoints, and scenario quizzes across all 5 tracks (`TR-1` to `TR-5`)

---

### M10 — Operations Intelligence, Forms & Launch QA (50%)
*Dependencies: M03, M04, M05, M08, M09 · Stories: US-06, US-14, US-16*
- [x] **T-070** (`P1`) Build **Smart Guard-to-Site Matching** (`AdminOpsPanel` in `/portal`) ranking guards by sector specialization, composite score, and attendance
- [x] **T-071** (`P0`) Wire live **Form Delivery Pipeline** (`/api/forms/[type]` for `quote`, `contact`, `guard-application`) with honeypot, rate limit, BD mobile validation, and reference IDs + `/contact` page
- [x] **T-072** (`P1`) Build **SEO Sitemap & Robots** (`src/app/sitemap.ts`, `src/app/robots.ts`) covering all bilingual routes
- [x] **T-073** (`P0`) Configure strict HTTP security headers in `next.config.ts` & publish `public/.well-known/security.txt`
- [ ] **T-074** (`P0`) Write **Playwright E2E & Smoke Suite** testing all `bn`/`en` routes, 3D fallback, calculator, portal RBAC, reviews, and video quiz flow
- [ ] **T-075** (`P0`) Performance & Accessibility Audit: Lighthouse Mobile ≥ 90 (Perf), ≥ 95 (A11y/SEO), 360px viewport verification on real 4G Android device
- [ ] **T-076** (`P0`) Native Bangla editorial proofread across all dictionaries, portal labels, quizzes, and legal pages
- [ ] **T-077** (`P1`) Production cutover checklist: set `site.isPlaceholder = false`, load real company licences/photos/videos, enable `.com.bd` DNS & Google Business Profiles

---

## 3. Recommended Execution Order (Sprints)

1. **Sprint 1 (M03):** Complete all remaining static bilingual pages & trust surfaces so the public website has zero "coming soon" gaps.
2. **Sprint 2 (M05):** Launch the Smart Decision-Maker tools (Deployment Calculator, Risk Self-Audit, QR Verifier UI with mock lookup) — delivers immediate buyer differentiation before backend auth is even needed.
3. **Sprint 3 (M04):** Layer in the 3D Real-Life Hero Diorama, Site Explorer, and 3D Bangladesh Coverage Map with mobile fallbacks.
4. **Sprint 4 (M06 → M07):** Provision Postgres + RBAC Auth + PDPO-safe Guard/Handler Profiles & Work History Portal.
5. **Sprint 5 (M08 → M09):** Launch the Review/Ranking/Company Feedback System + Video Training Academy with quizzes & handler sign-off.
6. **Sprint 6 (M10):** Connect Smart Guard-to-Site Matching, live form pipelines, security headers, Playwright E2E, and Launch QA.

---

## 4. Tracker Maintenance Rules

- Run `npm run check` (`check:content` + `typecheck` + `lint`) after every module change.
- Update task checkboxes (`[ ]` → `[x]`) and recalculate the Section 1 progress table at the end of each completed task or sprint.
- Never mark a task `[x]` until its acceptance criteria are verified in both `bn` and `en` locales.
