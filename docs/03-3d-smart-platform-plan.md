# 3D Real-Life Security Platform & Smart Decision-Maker Blueprint

**Builds on:** [`01-site-structure.md`](01-site-structure.md) & [`02-build-plan.md`](02-build-plan.md)
**Current baseline:** M01 + M02 (bilingual `bn`/`en` Next.js 16 shell, Home, Services hub, Manned Guarding service page).
**Target evolution:** Transform the website from a static bilingual brochure into an **interactive 3D real-life security experience**, a **smart buyer & operations decision-maker**, a **Guard & Handler Portal** with verified work history, rankings, and company feedback, and a **video-based Guard Training Academy**.

---

## 1. Strategic Pillars & Guardrails

Every enhancement must preserve the core rules established in [`02-build-plan.md`](02-build-plan.md):
- **Bangla-first, British English second:** identical key parity enforced by `scripts/check-content.mjs`, Unicode-only Bengali.
- **Honest, dignified representation:** real-life manpower guarding in Bangladesh (no firearm/tactical-weapon imagery; include female guards; realistic Dhaka/Gazipur/Chattogram environments).
- **Mid-range Android on 4G performance:** static marketing shell stays fast (LCP < 2.5s); 3D canvases and video players are code-split, lazy-loaded (`IntersectionObserver` + `next/dynamic`), and automatically downgrade to crisp 2D interactive views if WebGL is unavailable or `prefers-reduced-motion` is active.
- **Legal & Privacy compliance:** adheres to the *Private Security Services Act, 2006* and *Personal Data Protection Ordinance 2025* (no raw NID numbers, medical files, or police clearance PDFs exposed publicly or to unverified accounts; client views show verified status badges only).

---

## 2. Pillar A — 3D Real-Life Security Experience

Instead of abstract sci-fi shapes, the 3D layer models **real Bangladeshi security environments** with PBR lighting, realistic architecture, and interactive post hotspots.

### 2.1 Four Core 3D Real-Life Scenes

| Scene ID | Where It Lives | Real-Life Environment | Interactive Capabilities |
|---|---|---|---|
| **3D-01: Hero Guard Post Diorama** | Home Hero (`Hero.tsx`) | Modern Dhaka commercial/factory entrance gate with security booth, boom barrier, visitor log desk, CCTV mast, and uniformed male & female guards | **Day / Night Shift Toggle** (switches sun lighting to night floodlights + reflective vest glow); orbit/tilt camera; click post badges to inspect shift discipline |
| **3D-02: Site-Type Post Explorer** | `/services`, `/services/[slug]`, `/industries/[slug]` | Switchable 3D architectural cutaways: (1) RMG Factory Gate & Loading Bay, (2) Corporate Tower Lobby & Turnstiles, (3) Bank Branch & ATM Vestibule, (4) Residential Apartment Gate & Basement | Clickable 3D hotspots (*Main Gate*, *Female Search Lane*, *Fire Exit*, *Patrol Checkpoint*, *Blind Spot*) showing guard duty SOPs and recommended shift coverage |
| **3D-03: Bangladesh 3D Operations Map** | Home Coverage + `/coverage` | Accurate official GeoJSON/TopoJSON boundaries of Bangladesh's **8 divisions & 64 districts** extruded in 3D | Click/hover divisions to view HQ/branch offices, active sites, deployed guards, response radius, and available rapid-relief pool |
| **3D-04: Guard Turnout & Equipment Inspector** | `/services/manned-guarding` & `/training` | 360° real-life uniform & non-lethal kit inspection (uniform, QR ID badge, whistle, LED torch, NFC patrol tag/logbook, rain poncho, radio) | Tap equipment items to see bilingual SOP usage rules and inspection standards |

### 2.2 3D Technical & Performance Architecture
- **Stack:** `three`, `@react-three/fiber`, `@react-three/drei` (loaded only inside `"use client"` islands wrapped in `next/dynamic(..., { ssr: false })`).
- **Asset pipeline:** Draco-compressed `.glb` models (`<= 450 KB` per scene), baked ambient occlusion textures, instanced geometry for fences/trees/vehicles, max 1024×1024 compressed WebP/KTX2 textures.
- **Progressive fallback:** Device capability check (WebGL2 + GPU tier + `saveData` header + `prefers-reduced-motion`). Low-end / data-saver devices render an interactive high-res isometric 2D hotspot diagram with zero Three.js download.

---

## 3. Pillar B — Smart Decision-Maker Engine

Moves the buyer journey from *"fill a form and wait for a call"* to **instant, data-backed security planning**.

### 3.1 Smart Features

1. **Smart Security Needs & Deployment Calculator (`/quote` & embedded preview)**
   - **Inputs:** Site type (RMG, Bank/ATM, Corporate, Apartment, Hospital, School, Event), number of entry/exit gates, premises footprint/floors, operating schedule (24/7 vs daytime vs Eid/holiday surge), special compliance needs (female guard search lane, BSCI/Accord fire-watch certification, English-speaking concierge), location (Division → District → Thana).
   - **Decision Engine Outputs:**
     - Recommended total guard headcount broken down by post (Gate, Patrol, Reception/Lobby, Night Watch, Relief pool).
     - Optimal shift model (**3×8 hr** vs **2×12 hr** with compliance & fatigue warning).
     - Recommended Supervisor-to-Guard ratio and weekly inspection cadence.
     - Female-to-male guard ratio suggestion (e.g., mandatory female search post for RMG/hospitals).
     - Transparent monthly BDT (`৳`) estimate band (base wage + statutory/welfare compliance + supervision overhead), clearly marked as *preliminary estimate subject to free physical site survey*.
     - One-click **Export Proposal Brief (PDF / WhatsApp summary)** pre-filled with the exact calculation.

2. **Site Vulnerability & Risk Self-Audit (`/tools/risk-audit`)**
   - 10-question guided diagnostic covering perimeter lighting, visitor logging, rear loading bays, shift-change gaps, fire-exit discipline, and holiday shutdown risk.
   - Outputs a **0–100 Security Readiness Score**, risk category breakdown, and a prioritized remediation plan linked to specific guarding services & SOPs.

3. **Smart Guard-to-Site Matching Engine (Portal + Client Shortlist)**
   - Scores and ranks available guards for a site based on:
     - Required training certifications (e.g., *Fire Watch* for RMG, *ATM Vigilance* for Banks)
     - Composite Guard Ranking Tier & attendance record
     - Proximity / commute feasibility (same or adjacent Thana)
     - Language & role fit (e.g., bilingual reception vs industrial gate)
     - Conflict-free history (excludes guards previously flagged at that specific client site).

4. **Live Guard Badge & QR Authenticity Verifier (`/verify/[badgeId]`)**
   - Clients, facility managers, or visitors scan a guard's physical ID QR code (or type their Badge ID) to verify:
     - Active employment status (`Active` / `On Leave` / `Inactive`)
     - Verified training badges & clearances (`NID Verified ✓`, `Police Clearance ✓`, `Fire Safety ✓`)
     - Current authorized site assignment (masked location label) & assigned Handler's hotline.

5. **Seasonal & Compliance Intelligence**
   - **Eid / Long-Holiday Surge Planner:** dynamic banner & calculator preset for factories/offices left unattended during Eid-ul-Fitr / Eid-ul-Azha.
   - **RMG Buyer-Audit Readiness Pack:** maps guarding & fire-watch records to international garment buyer compliance expectations.

---

## 4. Pillar C — Guard & Handler Portal (`/portal`)

A dedicated, mobile-friendly authenticated web portal supporting **four roles** (`guard`, `handler`, `client`, `admin`).

### 4.1 Guard Profile & Digital Career Passport
- **Public/Client-Safe View:** Guard ID, verified photo, current Rank Tier (`Trainee` → `Bronze` → `Silver` → `Gold` → `Platinum`), years of service, Ex-Forces / Ansar-VDP indicator, languages, completed Training Badges, composite rating (`★ 4.8 / 5.0`), attendance/punctuality %, current assigned Handler.
- **Compliance & Vetting Status Flags (PDPO 2025 safe):** displays boolean/date verification seals (`NID Verified`, `Police Clearance Current`, `Medical Fit`, `References Checked`)—raw sensitive documents remain encrypted and restricted to authorized HR/Operations admins only.

### 4.2 Handler (Field Supervisor) Profile & Operations Desk
- **Handler Profile:** Name, rank/experience, assigned zones/districts, active site count, guards supervised, average site-visit frequency, **Client Retention Score**, and **Guard Welfare Pulse Score** (anonymous feedback from supervised guards to ensure fair treatment and prevent supervisor misconduct).
- **Handler Workspace:**
  - Today's site inspection checklist & GPS/NFC check-in log
  - Guard attendance & shift handover tracker
  - Quick field-rating submission (uniform/turnout, alertness, logbook accuracy)
  - Incident report triage & escalation to 24/7 Ops Desk
  - Practical training verification & remedial video assignment.

### 4.3 Previous Work History (Verified Deployment Ledger)
Every guard carries an immutable, tamper-evident timeline of past assignments:
- Client / Site label (company name if written consent exists, otherwise verified sector descriptor e.g. *"Export RMG Factory — Gazipur"*)
- Post & Shift Role (e.g., *Main Gate Lead*, *Night Patrol*, *Corporate Lobby*)
- Deployment Dates & Total Shifts Completed
- Attendance % & Punctuality %
- Completion Status (*Contract Completed*, *Promoted*, *Client Site Ended*, *Transferred*)
- Verified Handler Sign-off.

### 4.4 Review, Ranking & Previous Company Feedback System
- **5-Criteria Weighted Evaluation Rubric (1–5 scale):**
  1. Punctuality & Attendance (`25%`)
  2. Uniform, Turnout & Bearing (`20%`)
  3. Protocol & SOP Compliance (`25%`)
  4. Communication & Respectful Conduct (`15%`)
  5. Emergency & Incident Readiness (`15%`)
- **Composite Ranking Formula:**
  - `Composite Score = 0.45 × Client Company Reviews + 0.35 × Handler Field Inspections + 0.20 × (Training Quiz Avg & Verified Attendance)`
  - Auto-promotes guards across tiers (`Bronze` ≥ 3.5, `Silver` ≥ 4.0, `Gold` ≥ 4.4, `Platinum` ≥ 4.75 with ≥ 12 months verified history & zero major disciplinary flags).
- **Previous Company Feedback Ledger:**
  - Client representatives submit structured monthly or end-of-deployment reviews (rubric scores + written feedback + *"Would Re-hire / Recommend"* flag).
  - Operations moderates reviews only for abusive/defamatory language or factual errors before publishing to the guard's profile.
- **Guard Fairness & Dispute Channel:**
  - Guards see all reviews affecting their rank, receive automated training recommendations for low-scoring criteria, and can file a **Fairness Review Appeal** to Operations with context/evidence before a dispute locks their tier.

---

## 5. Pillar D — Video-Based Guard Training Academy (`/training` & `/portal/training`)

Designed specifically for **mid-range Android devices on mobile data** and **high comprehension** across literacy levels.

### 5.1 Five-Track Curriculum

| Track | Target Audience | Core Video Modules (5–10 min each) |
|---|---|---|
| **TR-1: Core Guarding Foundations** | All new recruits | Post discipline & alertness · Shift handover & logbook writing · Respectful Bangla (`আপনি`) & English greetings · Turnout & grooming |
| **TR-2: Access Control & Screening** | Gate & corporate guards | Visitor ID & pass verification · Vehicle & delivery check · **Female Guard respectful bag/person search SOP** · Tailgating prevention |
| **TR-3: Fire Safety & Evacuation** | All guards (mandatory RMG) | Fire triangle & extinguisher classes (PASS method) · Smoke/alarm first response · Emergency gate unlocking & muster-point crowd control |
| **TR-4: Sector-Specific SOPs** | Specialized posts | Bank & ATM vestibule vigilance · Corporate concierge & VIP escort · Hospital ER empathy & crowd control · Apartment intercom & parcel rules |
| **TR-5: De-escalation, First Aid & Ethics** | All guards + Handlers | Verbal de-escalation (non-violent) · Legal limits under BD law (no unlawful detention) · Basic CPR/bleeding first aid · Anti-bribery & zero-recruitment-scam ethics |

### 5.2 "Proper Learning" Enforcement Mechanics
1. **Bangla-First Video Player:** Bangla voiceover with synced Bangla + English subtitles, quality switcher (`360p` data-saver / `720p`), and downloadable 1-page visual Bangla PDF quick-reference card.
2. **Active Attention Verification:**
   - First-watch scrub-lock (prevents dragging slider straight to the end).
   - 1–2 mid-video interactive pause prompts (*"What should the guard do next at this gate?"*).
3. **Audio-Assisted Scenario Quiz:**
   - 5 scenario questions per module (with Bangla text-to-speech / voiceover button so comprehension is tested, not fast reading speed). Passing mark: **80%**.
4. **Two-Stage Certification (Video + Field):**
   - Passing the video quiz grants `Theory Passed` status.
   - The guard's **Handler** performs a 5-minute practical observation drill on-site or at the academy and signs off `Practically Verified ✓` in the Portal.
   - Only then is the **Digital Training Certificate** issued and credited toward the Guard's Ranking & Smart Site Matching eligibility.
5. **Remedial Auto-Assignment:**
   - Any Handler inspection warning or Client review dip (< 3.5 on a criterion) automatically queues the matching refresher video in the guard's portal.

---

## 6. Module Breakdown, User Stories & Features

The entire platform is organized into **10 cohesive modules** (`M01`–`M10`):

| Module | Name | Summary |
|---|---|---|
| **M01** | Core Foundation, i18n & Security Baseline | Next.js 16 bilingual (`bn`/`en`) architecture, design tokens, layout shell, CI parity/Unicode gates *(Done)* |
| **M02** | Core Marketing & Services Showcase | Home page, Services hub, Manned Guarding detail page *(Done)* |
| **M03** | Complete Static Sitemap & Trust Pages | Remaining service pages (×5), industry pages (×6), About/Licences/Management, Clients, FAQ, News, Legal |
| **M04** | 3D Real-Life Environments & Coverage Map | Interactive 3D Hero Diorama (Day/Night), 3D Site Explorer, 3D Bangladesh Division Map, 3D Equipment Inspector + 2D fallback |
| **M05** | Smart Decision-Maker & Diagnostic Suite | Deployment & Guard-Count Calculator, Site Risk Self-Audit, Proposal PDF/WhatsApp export, Eid/RMG intelligence, QR Badge Verifier |
| **M06** | Backend, Auth, Database & PDPO Compliance | PostgreSQL schema, Role-Based Auth (Guard/Handler/Client/Admin), OTP/BD phone login, audit logging, Turnstile/rate limiting |
| **M07** | Guard & Handler Profiles + Work History | Guard Career Passport, vetting verification flags, Handler profile & ops dashboard, verified deployment history ledger |
| **M08** | Review, Ranking & Company Feedback Engine | 5-criteria rubric, weighted composite ranking & tiers, client feedback submission & moderation, guard appeals, handler welfare pulse |
| **M09** | Video Training Academy & LMS | Public academy overview, adaptive Bangla video player, scrub-lock & checkpoints, audio-assisted quizzes, handler practical sign-off, certificates |
| **M10** | Operations Intelligence, Forms & Launch QA | Smart Guard-to-Site Matcher, Quote/Contact/Apply-Guard live delivery, Playwright E2E, Lighthouse mobile ≥ 90, security headers A+ |

### 6.1 User Stories by Persona

#### Persona 1: Corporate / Factory / Apartment Buyer (Decision Maker)
- **US-01 (3D Site Visualization):** As a factory operations manager, I want to explore a 3D real-life factory gate and shift-change model with day/night modes so I can visually understand where guards and supervisors will be positioned before hiring.
- **US-02 (Smart Deployment Estimator):** As a procurement officer, I want to enter my site type, gate count, shift model, and special needs (e.g., female search guards) to immediately receive a recommended guard count, supervisor ratio, and BDT budget range so I can prepare internal budget approval.
- **US-03 (Site Risk Self-Audit):** As an apartment committee chair, I want to complete a quick risk checklist and get a readiness score with gap recommendations so I know whether we need night patrol or gate upgrades.
- **US-04 (Guard Verification):** As a site admin, I want to scan a guard's ID QR code on-site to verify they are actively employed, assigned to my premises, and hold valid fire-safety/vetting clearances.
- **US-05 (Company Review Submission):** As a client manager, I want to rate deployed guards monthly across punctuality, turnout, protocol, conduct, and incident readiness and write feedback so top performers are rewarded and issues are corrected quickly.
- **US-06 (Smart Shortlist):** As a corporate buyer, I want to review pre-matched guard profiles (with verified work history, rank tier, and anonymised previous company feedback, without exposing private NID data) before deployment.

#### Persona 2: Security Guard (Personnel)
- **US-07 (Mobile Guard Application):** As a candidate from outside Dhaka, I want a simple Bangla-first application with clear eligibility rules and a prominent "zero recruitment fee" warning so I can apply safely from my Android phone.
- **US-08 (Digital Career Passport):** As a guard, I want a mobile portal showing my verified ID, rank tier, completed deployments, attendance record, and certificates so my professionalism is formally recognized.
- **US-09 (Transparent Feedback & Appeals):** As a guard, I want to read feedback from previous client companies and my handler, see how my rank is calculated, and appeal an unfair rating so my livelihood is protected.
- **US-10 (Video Learning on Mobile Data):** As a guard, I want short Bangla training videos with a low-data mode, subtitles, and voice-assisted quizzes so I can properly learn fire safety, visitor screening, and emergency protocols.
- **US-11 (Handler Welfare Pulse):** As a guard, I want to anonymously rate my handler's fairness and support (on-time relief, respectful treatment) so management maintains healthy working conditions.

#### Persona 3: Handler / Field Supervisor
- **US-12 (Site Inspection & Roster View):** As a handler, I want a mobile dashboard of my assigned sites and guards where I can log inspection visits, shift handovers, and turnout ratings in under a minute.
- **US-13 (Practical Training Sign-off):** As a handler, I want to verify a guard's practical field drill after they pass a video quiz so certificates reflect real-world competence, not just video watching.
- **US-14 (Remedial Assignment & Smart Matching):** As a handler, I want the system to suggest qualified replacement/relief guards near a site and auto-assign refresher videos when a guard misses an SOP step.

#### Persona 4: Operations Admin / Training Lead
- **US-15 (Vetting & Compliance Gate):** As an ops admin, I want to record NID, police clearance, and medical verification dates privately while exposing only safe verification badges to portals and QR checks.
- **US-16 (Review Moderation & Analytics):** As an ops manager, I want to approve client reviews, monitor rank distributions, track training completion across divisions, and ensure SLA compliance across all handlers.

---

## 7. Core Data Model & API Surface (Preview for M06–M09)

```
users (id, phone_e164, role: guard|handler|client|admin, locale, status)
  ├── guard_profiles (user_id, badge_code, rank_tier, composite_score, ex_forces, languages[], specializations[], home_thana_id, handler_id)
  │     ├── vetting_records (guard_id, check_type, status, verified_at, expires_at)  # encrypted private metadata; badges only in public DTO
  │     ├── deployments (id, guard_id, site_id, role_title, shift_type, started_at, ended_at, shifts_completed, attendance_pct, punctuality_pct, end_reason, handler_signoff_by)
  │     ├── reviews (id, deployment_id, reviewer_role, scores_json, weighted_score, comment, would_rehire, moderation_status, appeal_status)
  │     └── training_enrollments (guard_id, module_id, watch_pct, quiz_score, theory_passed_at, practical_verified_by, certificate_code)
  ├── handler_profiles (user_id, title_bn, title_en, division_keys[], active_sites_count, inspection_sla_pct, welfare_pulse_avg)
  └── client_organizations (id, name, industry_slug, consent_to_display_name, district_id)
        └── sites (id, org_id, name, site_type, gate_count, required_guards, handler_id)
```

Key API / Server Action namespaces:
- `POST /api/decision/estimate` — Smart deployment & budget calculation
- `POST /api/decision/risk-audit` — Risk score & mitigation generator
- `GET  /api/verify/[badgeCode]` — Public minimal verification payload (PDPO-safe)
- `GET/POST /api/portal/guards`, `/api/portal/deployments`, `/api/portal/reviews`, `/api/portal/appeals`
- `GET/POST /api/training/modules`, `/api/training/progress`, `/api/training/quiz`, `/api/training/practical-signoff`
- `POST /api/ops/match-guards` — Ranked guard shortlist for a site specification

---

## 8. Companion Progress Tracker

All modules, user stories, and granular tasks are tracked in [`04-progress-tracker.md`](04-progress-tracker.md).
