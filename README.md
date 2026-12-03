<p align="center">
  <img src="docs/assets/card/logo-mark.svg" width="72" alt="nabz logo" />
</p>

<h1 align="center">nabz</h1>
<p align="center"><b>One card. Every hospital.</b><br/>
A lifelong, patient-owned health record for India, opened with a QR card and the patient's OTP.</p>

<p align="center">
  <img src="docs/assets/card/card-front.png" width="420" alt="nabz Health card front" />
  <img src="docs/assets/card/card-back.png" width="420" alt="nabz Health card back" />
</p>

> **Status:** Documentation complete (Sprint 0). Implementation starts with Sprint 1 (see [Roadmap](#17-roadmap)).
> **Disclaimer:** nabz is an **academic / portfolio project**. It is **not** a government service, is **not** linked to Aadhaar or ABHA, and uses **fictional demo data only**. Never enter real patient information.

---

## Table of contents

1. [The problem](#1-the-problem)
2. [The idea: GitHub for your health](#2-the-idea-github-for-your-health)
3. [A visit, start to finish](#3-a-visit-start-to-finish)
4. [The Health card](#4-the-health-card)
5. [IDs: Health ID, Doctor ID, Org ID](#5-ids-health-id-doctor-id-org-id)
6. [Who sees what](#6-who-sees-what)
7. [The 8 panels](#7-the-8-panels)
8. [Consent, privacy and audit](#8-consent-privacy-and-audit)
9. [How organisations and doctors are verified](#9-how-organisations-and-doctors-are-verified)
10. [Architecture](#10-architecture)
11. [Built to scale: 10,000 → 150 crore people](#11-built-to-scale-10000--150-crore-people)
12. [Tech stack](#12-tech-stack)
13. [Data model](#13-data-model)
14. [Repository structure](#14-repository-structure)
15. [Getting started](#15-getting-started)
16. [Demo accounts and demo story](#16-demo-accounts-and-demo-story)
17. [Roadmap](#17-roadmap)
18. [Development methodology](#18-development-methodology)
19. [Testing](#19-testing)
20. [Deployment](#20-deployment)
21. [Security and compliance](#21-security-and-compliance)
22. [Documentation index](#22-documentation-index)
23. [FAQ](#23-faq)
24. [Team and license](#24-team-and-license)

---

## 1. The problem

Medical history in India is scattered:

- **Paper files, WhatsApp photos and PDFs:** easy to lose, impossible to search.
- **Every hospital is an island.** Change hospitals and the new doctor starts from zero. Tests are repeated, allergies are missed, and old prescriptions are guessed from memory.
- **Labs and pharmacies are disconnected** from the doctor who ordered the test or wrote the prescription.
- **In an emergency,** nobody knows the patient's blood group, allergies or whom to call.
- **Insurance verification** means photocopies and phone calls.
- **Patients don't control their own data:** they don't know who has seen it.

## 2. The idea: GitHub for your health

| GitHub | nabz |
|---|---|
| A repository belongs to its owner | A **health record belongs to the patient** |
| Contributors push commits | Hospitals, doctors, labs and pharmacies **add records** |
| History can't be rewritten; fixes are new commits | Records are **append-only**; corrections are new versions with a reason |
| Owner grants access | Patient **approves access by OTP**, for a limited time and scope |
| Every action is in the log | **Every view and every write is audited**, and the patient can see the log |

The **physical card** is the key: show it at any hospital, lab or pharmacy in the country. The card holds only a revocable token, not your data.

## 3. A visit, start to finish

1. **Ananya applies** for a card on the website (photo, ID proof, address) → the nabz team verifies → she gets **Health ID `5821 47390 16286`** and a card.
2. She visits **Nandi Care Hospital**. The front desk scans her card, sees only her name and photo, and confirms it's her.
3. **Dr. Farhan** requests access. Ananya gets an **OTP** (or taps *Approve* in the app) and allows 60 minutes.
4. Dr. Farhan sees her history from **every** hospital and lab, writes a consultation, a **prescription** and a **lab order**, and signs.
5. At **Pulse Diagnostics** (any lab), she scans her card again → OTP → the lab uploads her CBC results and PDF → Dr. Farhan is notified.
6. At **Gulmohar Pharmacy**, the pharmacist scans → OTP → sees **only the active prescription** → dispenses.
7. Her **app** shows the visit, prescription, lab report, and exactly **who looked at her record and when**.
8. She files an insurance claim → **shares only that admission** with the insurer → the insurer verifies it.
9. She **loses her card** → blocks it in the app → the old QR stops working immediately → a new card arrives with the **same Health ID**.

## 4. The Health card

| Front | Back |
|---|---|
| Photo, name, date of birth, sex, **blood group**, QR, **Health ID**, serial, issue date | What happens when it is scanned, emergency contact (masked), "found this card" link, signature, serial, disclaimer |

- **The QR contains only a link with a random token** (`https://nabz.health/c/<token>`), never medical data. The server decides what to show, so a lost card can be switched off instantly.
- Standard **CR80** size (85.6 × 54 mm, like a bank card).
- A digital copy lives in the patient app (flip, full-screen QR, download).
- Full spec: [`docs/03-design/designcard.md`](docs/03-design/designcard.md). Editable SVGs: [`docs/assets/card/`](docs/assets/card).

## 5. IDs: Health ID, Doctor ID, Org ID

| ID | Format | Example | Notes |
|---|---|---|---|
| **Health ID** (patient) | 14 digits, shown `4-5-5` | `5821 47390 16286` | 13 random digits + check digit |
| **Doctor ID** | 10 digits, shown `5-5` | `31742 90581` | First digit is always **1–5**, so it can never look like an Indian mobile number (mobiles start 6–9) |
| **Org ID** | Type + 8 digits | `HSP 4821 7733` | `HSP` hospital · `LAB` lab · `PHR` pharmacy · `INS` insurer |
| Card serial | `NB-000001` | | Changes when a card is replaced; the Health ID never does |

All IDs are **random and non-sequential**. Weak patterns (`11111…`, `12345…`, repeated blocks) are rejected. The last digit is a **Verhoeff check digit** (the same algorithm Aadhaar uses), so any single mistyped digit or two swapped digits are caught before they reach the wrong patient.

## 6. Who sees what

| Who | Sees | Can add |
|---|---|---|
| **Anyone** who scans the card | Name, photo, age, sex, **blood group**, emergency contact (patient can hide it) | Nothing |
| **The patient** | Everything about themselves | Profile, emergency contact, self-reported allergies. **Never** edits prescriptions or reports. |
| **Doctor** | Full history, **after the patient's OTP**, for the approved time | Consultations, diagnoses, prescriptions, lab orders |
| **Hospital staff** | Full history after OTP; during an admission, until discharge | Visits, admissions, discharge summaries, documents |
| **Lab** | Identity + lab orders, after OTP | Lab results and reports |
| **Pharmacy** | **Active prescriptions only**, after OTP | Dispensing |
| **Insurer** | **Only what the patient shares for a specific claim**, until it expires | Nothing |
| **nabz admin** | Applications, documents, audit logs. **Not** medical records. | Approvals, blocks |
| **Emergency** (doctor, patient unconscious) | Summary only, 30 minutes, reason required; patient notified; reviewed by nabz | Vitals + emergency note |

## 7. The 8 panels

Each panel has its own colour and layout so staff always know where they are. All live in **one React app**.

| Panel | Colour | For | Key features |
|---|---|---|---|
| **Public site** | Teal | Everyone | Landing page, **Apply** (patient or organisation), track application, public scan page, login |
| **Admin** | Slate | nabz verification team | Review applications with documents side by side, approve → issue IDs and cards, **verify doctors**, card print queue, block/replace cards, directory, **audit explorer**, emergency-access review |
| **Patient** | Teal | Card holders (phone-first app) | Digital card + QR, timeline of all records, prescriptions, lab reports with trends, **approve/reject access**, end access, **who viewed my record**, lost card, insurance sharing, offline card (PWA) |
| **Hospital** | Blue | Admin, front desk, nurses | **Add doctors** (sent to admin for verification), OPD registration with token numbers, OPD queue board, admissions, wards, discharge summaries, upload reports |
| **Doctor** | Indigo | Verified doctors | Today's queue, scan + consent, **patient workspace** (summary · timeline · labs · documents), consultation note, **prescription builder** (`1-0-1` dosing, allergy and duplicate warnings), lab orders, print Rx, emergency access, AI summary (later) |
| **Laboratory** | Purple | Lab techs, pathologists | Check-in + consent, open orders from any doctor or walk-in tests, sample collection with labels, **result entry grid** with automatic High/Low flags, pathologist sign-off, printable reports |
| **Pharmacy** | Green | Pharmacists (tablet-first) | Scan → consent → **active prescriptions only** → full/partial dispense, substitution of the same generic, dispensing history |
| **Insurance** | Amber | Claims officers | Register claim → request records from the patient → **case view of shared items only** → verification checklist → verified/discrepancy |

Detailed screens, workflows, APIs and tests for each panel: [`docs/panels/`](docs/panels).

## 8. Consent, privacy and audit

```
Provider scans card ──► sees identity only ──► confirms "this is the person in front of me"
        │
        ▼
Requests access (purpose + scopes + duration) ──► patient gets OTP by SMS and an Approve card in the app
        │
        ▼
Grant created (e.g. 60 min, Summary + Visits + Prescriptions + Lab + Documents)
        │
        ▼
Every read is checked against the grant ──► every read and write is written to the audit log
        │
        ▼
Grant expires or the patient taps "End access" ──► data disappears from the provider's screen
```

| Purpose | Who | Default scopes | Default time |
|---|---|---|---|
| Consultation | Doctor | identity, summary, visits, prescriptions, lab, documents | 60 min |
| Admission | Hospital | all of the above + admissions | until discharge + 24 h |
| Lab test | Lab | identity, lab | 24 h |
| Dispensing | Pharmacy | identity, active prescriptions | 30 min |
| Emergency | Doctor (break-glass) | identity, summary | 30 min |

- **OTP:** 6 digits, 5 minutes, 3 attempts. The patient can also approve in the app, and can **narrow** what's shared before approving.
- **No smartphone?** The SMS OTP alone works: the patient reads it out to the doctor.
- **Append-only:** nothing clinical is ever edited or deleted; corrections are new versions with a reason, and the original stays visible.
- **Audit:** every view and write is logged; the patient sees their own log; admins investigate anomalies.

## 9. How organisations and doctors are verified

| Who applies | How | Documents (India) |
|---|---|---|
| **Patient** | Public site → Apply | Photo, mobile OTP, ID proof (**masked** Aadhaar / PAN / Voter ID / Passport / DL), address proof |
| **Hospital** | Public site → Apply as organisation | Clinical Establishments Act / state registration (e.g. **KPME** in Karnataka), PAN, authorised signatory ID + letter |
| **Lab** | Public site | Registration, pathologist's council registration, PAN (NABL optional) |
| **Pharmacy** | Public site | **Retail drug licence (Form 20 & 21)**, pharmacist's State Pharmacy Council registration, GSTIN, PAN |
| **Insurer / TPA** | Public site | **IRDAI** registration / TPA licence, CIN/PAN, signatory |
| **Doctor** | **Added by their hospital** → nabz admin verifies against the medical council register → **Doctor ID issued** | NMC / State Medical Council registration certificate, MBBS degree, photo ID, photo |

A doctor who is already verified at one hospital and joins another is simply **affiliated**: same Doctor ID, no re-verification. A doctor can also hold their own Health card as a patient.

*Document requirements are listed from public rules; verify them against current regulations before relying on them.*

## 10. Architecture

### V1: clickable product (frontend + mock data)

```
┌────────────── React UI (8 panels) ──────────────┐
│ never knows where data comes from               │
├────────────── Hooks (TanStack Query) ───────────┤
├────────────── api.* data-service interface ─────┤   same contract as the real backend
├───────────────┬─────────────────────────────────┤
│ mock/ (V1)    │ http/ (V2)                      │
│ in-memory DB  │ fetch /api/v1 → Express → Postgres│
│ + permissions │                                 │
│ + consent     │                                 │
│ + audit       │                                 │
│ + cross-tab   │                                 │
│   sync        │                                 │
└───────────────┴─────────────────────────────────┘
```

The mock layer is **not a toy**: it enforces the same roles, consent grants and audit logging that the backend will, so the UI is built against the real rules. Open the Doctor panel in one tab and the Patient panel in another: a prescription signed in one appears in the other instantly (BroadcastChannel sync).

### V2: real backend (pilot)

![Stage 1 pilot architecture](docs/assets/diagrams/stage1-pilot.png)

A **modular monolith** (Node + Express + TypeScript) with clear modules (identity, orgs, cards, consent, records, labs, dispensing, documents, notifications, audit, claims), one PostgreSQL database in Mumbai, object storage for files, a worker for SMS/PDF/background jobs, and a **transactional outbox** for events. Full details: [`docs/02-architecture/02-architecture.md`](docs/02-architecture/02-architecture.md).

## 11. Built to scale: 10,000 → 150 crore people

nabz starts small on purpose and grows in **four planned stages**. The API contract never changes; only what's behind it does.

| Stage | People | Peak load | Shape |
|---|---|---|---|
| 1 · Pilot | 10k → 1 lakh | < 50 RPS | Modular monolith, one PostgreSQL, one region |
| 2 · City/State | 1 lakh → 1 crore | ~1,500 RPS | + read replicas, Redis cache, separate workers |
| 3 · Multi-state | 1 crore → 20 crore | ~20,000 RPS | Services split by module, **distributed PostgreSQL sharded by patient**, Kafka, two Indian regions |
| 4 · National | 20 crore → **150 crore+** | **~2 lakh RPS** | **Cell-based**: ~32 identical cells × 5 crore patients, active-active across Mumbai + Hyderabad |

![National cell-based architecture](docs/assets/diagrams/national-cells.png)

**National-scale numbers** (assumptions in the design doc):

| | |
|---|---|
| Health events | ~600 crore/year (~1.6 crore/day), peak ~1,400/s |
| API traffic | ~1.3 lakh RPS peak → designed for 2 lakh |
| Audit log | ~150 billion entries/year → Kafka → ClickHouse → write-once archive |
| Documents | ~1.8 PB/year → tiered object storage |
| Health ID space | 9 × 10¹² IDs; 150 crore people use only 0.017 % |

**Why it scales:** almost every request is about **one patient**. So every clinical record, consent grant and audit entry is keyed by `patient_id`, and a patient's whole record lives on **one shard**. Consent checks and writes stay local single-shard transactions, and adding people means adding shards and cells, not redesigning. A global **directory** maps Health ID → cell, so no ID ever has to change.

**Day-one rules that make this possible** (cheap at 10k people): `patient_id` on every clinical row and query · no module reads another module's tables · transactional outbox · UUIDv7 keys · stateless API · idempotency keys · files never in the database · audit through an interface.

Full design with capacity math, latency budgets, caching, consistency, failure modes, disaster recovery and trade-offs: [**`docs/02-architecture/system-design.md`**](docs/02-architecture/system-design.md).

## 12. Tech stack

| Layer | V1 | V2+ |
|---|---|---|
| Language | TypeScript (strict) | TypeScript |
| Frontend | React, Vite, React Router, Tailwind CSS, shadcn/ui, lucide icons | same |
| Data fetching / state | TanStack Query, Zustand | same |
| Forms / validation | React Hook Form + **Zod** (shared schemas) | Zod on the server too |
| QR | `qrcode` (generate), `html5-qrcode` (scan) | same |
| Charts | Recharts | same |
| Backend | mock data-service in the browser | **Node.js + Express + Prisma** |
| Database | in-memory + localStorage | **PostgreSQL** (Supabase / RDS, Mumbai) → Citus at scale |
| Files | data URLs (demo) | S3-compatible object storage, signed URLs |
| Events / jobs | BroadcastChannel | outbox → pg-boss → Kafka |
| Testing | Vitest, Testing Library, Playwright | + Supertest, k6 |
| Hosting | Vercel | Vercel + Render/AWS (Mumbai) |

## 13. Data model

Core entities (full field-level spec in [`docs/02-architecture/database.md`](docs/02-architecture/database.md)):

```
users ── user_roles ── organizations ── org_staff
  │                         │
  ├── patients ── health_cards ── card_events
  │      ├── allergies · conditions · vitals
  │      ├── encounters ── clinical_notes · diagnoses · prescriptions(items) · lab_orders · admissions
  │      ├── lab_reports ── lab_results
  │      ├── documents
  │      ├── access_requests ── access_grants
  │      └── claim_shares ── insurance_claims
  └── doctors ── doctor_affiliations ── organizations

applications ── documents      audit_logs (insert-only)      notifications
```

## 14. Repository structure

```
nabz/
├── README.md                 ← you are here
├── docs/                     ← all design documentation (start with docs/README.md)
│   ├── 01-overview/          ← vision & delivery plan
│   ├── 02-architecture/      ← architecture, scale design, DB, connection, security, deployment, ADRs
│   ├── 03-design/            ← shared design system & card spec
│   ├── assets/               ← card SVG/PNGs & architecture diagrams
│   └── panels/<panel>/       ← design · workflow · frontend · backend per panel
├── apps/
│   ├── web/                  ← React app (all 8 panels)          [Sprint 1+]
│   └── api/                  ← Express API                        [V2]
└── packages/
    └── shared/               ← types, Zod schemas, ID utils, permissions, seed data
```

## 15. Getting started

> Planned commands. They become available as Sprint 1 lands.

**Requirements:** Node.js LTS, pnpm.

```bash
git clone <repo-url> nabz && cd nabz
pnpm install
pnpm dev                 # web app at http://localhost:5173 (mock mode)
pnpm test                # unit + component tests
pnpm e2e                 # Playwright golden-path test
pnpm build               # production build of the web app
```

Environment (`apps/web/.env`):

```
VITE_DATA_MODE=mock          # mock | api
VITE_APP_URL=http://localhost:5173
VITE_API_URL=http://localhost:4000/api/v1   # V2 only
```

Reset demo data any time from the top-bar menu → **Reset demo data**.

## 16. Demo accounts and demo story

The login page has a **"Log in as…"** list of fictional seed users, one per role: platform admin, patient (Ananya Rao), hospital admin and front desk (Nandi Care Hospital), doctor (Dr. Farhan Siddiqui), lab tech and pathologist (Pulse Diagnostics), pharmacist (Gulmohar Pharmacy), claims officer (Suraksha Health Insurance).

OTPs appear in an on-screen **Phone Simulator** labelled **DEMO**: no real SMS is sent in V1.

Seed data: 3 hospitals, 2 labs, 2 pharmacies, 1 insurer, 8 doctors, 12 patients, ~40 visits, ~30 prescriptions, ~15 lab reports, 3 claims. **All fictional.**

The 10-step demo story (also the main automated test) is in [`docs/01-overview/01-plan.md` §5](docs/01-overview/01-plan.md).

## 17. Roadmap

| Sprint | Goal | Status |
|---|---|---|
| S0 | Documentation and design | ✅ Done |
| S1 | Foundation: repo, design system, router, data layer, seed data, ID utilities, card component | ⏭ Next |
| S2 | Public site + Apply + public scan page | |
| S3 | Admin panel | |
| S4 | Patient panel | |
| S5 | Hospital panel | |
| S6 | Doctor panel | |
| S7 | Lab + Pharmacy panels | |
| S8 | Insurance + polish + end-to-end tests + deploy | |
| S9–S12 | **V2**: real backend, database, auth, file storage | |
| V3 | AI summary (read-only, cited), real SMS, PDF cards, ABHA/FHIR interop research, offline mode | |

## 18. Development methodology

**Iterative-incremental (Agile, Scrum-lite), documentation-first.**

- Contracts first: data model, API, access rules and screens are fixed in docs **before** code.
- One panel per one-week sprint, built end-to-end and demo-able.
- Every requirement has an ID (e.g. `DOC-08`) used in commits: `feat(doctor): prescription builder [DOC-08]`.
- **Definition of Done:** matches the design doc · uses the data layer (no direct storage) · permission-checked · audited · validated · loading/empty/error states · tested · no real branding or data.
- Decisions that are hard to reverse are recorded as ADRs in `docs/02-architecture/adr/`.

Details: [`docs/01-overview/01-plan.md`](docs/01-overview/01-plan.md).

## 19. Testing

| Level | Tool | Covers |
|---|---|---|
| Unit | Vitest | ID generation + Verhoeff, dose quantity, allergy matching, lab flags, permissions |
| Component | Testing Library | Forms, consent dialogs, guards, empty/error states |
| End-to-end | Playwright | The 10-step golden path across all panels |
| API (V2) | Supertest | Every endpoint's permission and validation rules |
| Load (V2+) | k6 | OPD-morning peak scenario before each scale stage |

## 20. Deployment

- **V1:** static build on Vercel; SPA rewrites so deep links like `/c/<token>` work.
- **V2:** web on Vercel, API on Render/AWS, PostgreSQL + storage in the **Mumbai** region.
- **CI (GitHub Actions):** lint → typecheck → tests → e2e → deploy; `main` is protected.

Details: [`docs/02-architecture/deployment.md`](docs/02-architecture/deployment.md).

## 21. Security and compliance

- Consent-checked reads, role checks in every service, immutable audit log visible to the patient.
- QR tokens are random, revocable and stored only as hashes.
- Staff two-factor login, idle lock on shared hospital computers, rate limits on scans and OTPs.
- Encryption in transit and at rest; data kept in India; only the last 4 digits of Aadhaar ever stored.
- Designed with the **DPDP Act 2023** in mind (specific, withdrawable consent; purpose limitation; grievance contact).
- **No government emblems or names**, in line with the State Emblem of India (Prohibition of Improper Use) Act, 2005.

Details: [`docs/02-architecture/security.md`](docs/02-architecture/security.md). *Not legal advice; a real deployment needs legal review.*

## 22. Documentation index

| Doc | What it covers |
|---|---|
| [docs/README.md](docs/README.md) | Index and conventions |
| [00-vision.md](docs/01-overview/00-vision.md) | Vision, locked decisions, IDs, access matrix, documents |
| [01-plan.md](docs/01-overview/01-plan.md) | Methodology, sprints, Definition of Done, demo story |
| [02-architecture.md](docs/02-architecture/02-architecture.md) | Stack, repo layout, layers, roles |
| [system-design.md](docs/02-architecture/system-design.md) | Scale design 10k → 150 crore |
| [database.md](docs/02-architecture/database.md) | Data model |
| [connection.md](docs/02-architecture/connection.md) | Consent handshake, cross-panel flows, events |
| [security.md](docs/02-architecture/security.md) | Security model and threats |
| [deployment.md](docs/02-architecture/deployment.md) | Environments and CI/CD |
| [design.md](docs/03-design/design.md) | Design system and panel themes |
| [designcard.md](docs/03-design/designcard.md) | Health card spec |
| [panels/](docs/panels) | design · workflow · frontend · backend for each of the 8 panels |

## 23. FAQ

**Why not just use ABHA?**
ABHA (the government's Ayushman Bharat Health Account) is the national digital health ID. nabz is an independent project focused on the **physical card + day-to-day workflow** at hospitals, labs and pharmacies. An interoperability adapter (FHIR / ABDM) is planned as future research, not a dependency.

**Why does the doctor need my OTP? Isn't that slow?**
It takes under 30 seconds, and it's the only thing stopping anyone with a photo of your card from reading your history. During an admission, one OTP covers the whole stay.

**What if I don't have a smartphone?**
The OTP comes by SMS to any phone. You read it out to the doctor.

**What if I'm unconscious?**
A verified doctor can use **emergency access** with a written reason: summary only, 30 minutes, you're notified, and the nabz team reviews it.

**Can I delete a prescription I don't like?**
No. Medical records are append-only. You can see everything, control who sees it, and ask the doctor to amend it. The amendment is a new version with a reason.

**What if I lose my card?**
Block it in the app: the old QR stops working immediately. A replacement keeps your Health ID and all your records.

**Why one app for 8 panels instead of 8 apps?**
One builder, one codebase, shared components and types, one deployment. Each panel is a self-contained folder, so splitting later is easy.

**Can it really handle 150 crore people?**
The design does: see [`docs/02-architecture/system-design.md`](docs/02-architecture/system-design.md). The pilot runs on one small server; the path to national scale is planned stage by stage, with triggers for when to move.

## 24. Team and license

- **Builder:** Tushar Jain
- **License:** to be decided (all rights reserved until then)
- Contributions: open an issue first; follow the Definition of Done in `docs/01-overview/01-plan.md`.

<p align="center"><sub>Academic project · Not a government service · Demo data only</sub></p>
