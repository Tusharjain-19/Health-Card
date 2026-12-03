# HealthCard - 00-vision.md

> **HealthCard**. One card. Every hospital.
> Status: **v0.1 - decisions locked on 03/12/2026**. Every later doc must agree with this file; if a doc needs to break a rule here, change this file first.

---

## 1. What we are building

A health record that belongs to the person, not the hospital. Every visit (prescription, report, lab result, admission) is added to the patient's record by whoever produced it. The patient carries a physical card with a QR code. Any verified hospital, doctor, lab or pharmacy can scan it and, **with the patient's OTP**, see the history and add to it.

Analogy: GitHub for patient data. The patient owns the repository. Providers can commit, but nobody can rewrite history.

### Positioning
- **Type:** academic / portfolio project (decision 1 = b). It's built to be demo-able and architecturally honest, but it isn't production-certified.
- **Not a government product.** No national emblem, no MoHFW / NHA / Aadhaar / ABHA branding anywhere. The card says "Not a government ID".
- ABHA linking is a future feature, not a dependency.

---

## 2. Locked decisions

| # | Decision | Value |
|---|---|---|
| D1 | Project type | Academic / portfolio. Real security design and real architecture; dummy data in V1. |
| D2 | Access model | **Public scan** shows only name, photo, age/sex, blood group and emergency contact. **Owner** (logged-in patient) sees everything. **Providers** see the full record only after the patient's OTP or app approval, limited in scope and time. |
| D3 | IDs | Patient Health ID = 14 digits. Doctor ID = 10 digits. Both random, non-sequential, with a check digit (see §5). |
| D4 | Stack | React + TypeScript (Vite). V2 backend: Node + Express + Prisma + PostgreSQL (Supabase, Mumbai). Details in `02-architecture.md`. |
| D5 | Panels | 7 panels plus a public site (see §3). |
| D6 | Team | Solo builder: Tushar. |
| D7 | V1 scope | **Frontend only**, with a dummy-data file, brand and card design. No backend in V1. |

---

## 3. Panels

| # | Panel | Who | Core job |
|---|---|---|---|
| 0 | **Public site** | Anyone | Landing page, **Apply** (patient or organisation), application status, public scan page `/c/:token`, "found a card" |
| 1 | **Platform Admin** | HealthCard team | Verify applications (patients, hospitals, labs, pharmacies, insurers, doctors), issue Health IDs, Doctor IDs and cards, block cards, audit log |
| 2 | **Patient** | Card holder | Digital card and QR, full timeline, reports, prescriptions, approve or revoke access, "who viewed my record". **Read-only on clinical records.** |
| 3 | **Hospital** | Hospital admin and front desk | Add doctors (with documents, which go to Platform Admin for approval), departments, OPD visits, admissions/discharge, upload hospital reports |
| 4 | **Doctor** | Verified doctor | Scan → OTP → patient summary → consultation and prescription. AI summary (V2, read-only, every line linked to its source record). Emergency mode (break-glass, logged). |
| 5 | **Laboratory** | Independent lab | Scan → OTP → upload structured results (test, value, unit, range) plus the report PDF, with sample and report dates |
| 6 | **Pharmacy** | Pharmacist | Scan → OTP → **active prescriptions only** → mark dispensed (full or partial). Never sees diagnoses or reports. |
| 7 | **Insurance** | Insurer / TPA | **Claim-scoped only.** The patient shares specific encounters for a specific claim, with an expiry. The insurer can verify "treated at X on date Y for Z". No free search. |

### Onboarding rules
- **Patient**: applies on the public site → Platform Admin verifies → Health ID and card issued.
- **Organisation** (hospital, lab, pharmacy, insurer): applies on the public site with its own document set (§6) → Platform Admin verifies → Org ID and panel login issued.
- **Doctor**: the hospital adds the doctor and uploads documents → Platform Admin verifies the registration → **10-digit Doctor ID** issued and login activated. Until approved, the doctor exists only as "pending" and can't access patients.
- A doctor is also a person and can apply for their own Health card. A person can be a patient and a doctor at once: one person, two roles.

---

## 4. Access matrix

| Who scans / opens | Sees | Can write |
|---|---|---|
| Anyone (no login) | Name, photo, age, sex, blood group, emergency contact (patient can hide contact) | Nothing |
| Patient (own card, logged in) | Everything | Own profile and emergency info only; **never** clinical records |
| Doctor | Full record after OTP, for the approved duration | Consultations, prescriptions, diagnoses |
| Hospital staff | Full record after OTP | Visits, admissions, discharge, reports |
| Lab | Patient identity plus lab orders after OTP | Lab results and reports |
| Pharmacy | Active prescriptions after OTP | Dispense status |
| Insurance | Only what the patient shared for the claim | Nothing (only "verified" status) |
| Platform Admin | Accounts, documents, audit log. **Not** clinical records. | Approvals, blocks |
| Emergency (break-glass) | Doctor only, needs a reason; 30 min; patient notified | Same as doctor |

**Every record is append-only.** A correction creates a new version linked to the old one, with a reason. Every view and write goes into the audit log, and the patient can see it.

**The QR holds only a token** (`https://healthcard.health/c/<token>`), never data. The server decides what to show, so a lost card can be blocked and replaced without changing the Health ID.

---

## 5. ID scheme

| ID | Format | Example | Rules |
|---|---|---|---|
| Health ID | 14 digits, shown `4-5-5` | `5821 47390 16286` | 13 random digits + Verhoeff check digit; first digit 1–9 |
| Doctor ID | 10 digits, shown `5-5` | `31742 90581` | 9 random digits + Verhoeff check digit; **first digit 1–5** so it can never look like an Indian mobile number (mobiles start 6–9) |
| Org ID | Type code + 8 digits | `HSP 4821 7733` | Codes: `HSP` hospital, `LAB` lab, `PHR` pharmacy, `INS` insurer; last digit is a check digit |
| Card serial | `NB-` + 6+ digits | `NB-000001` | Sequential is fine: the serial identifies the physical card, not the person |
| Card token | 22-char base62 (128-bit) | `7Qx2Kp9mVb4RtY8wZc3N..` | Goes in the QR; revocable; only its hash is stored (V2) |

**"Not easy" rules (reject and regenerate if any match):**
- All digits the same (`11111…`)
- An ascending or descending run of 5 or more (`12345`, `98765`)
- A repeated block (`1212 1212…`, `5821 5821…`)
- Fewer than 5 distinct digits
- Already exists (uniqueness check)

**Why Verhoeff:** it catches every single-digit typo and every swap of two neighbouring digits, so a mistyped ID is rejected before it reaches the wrong patient. Aadhaar uses the same algorithm. With 14 digits there's capacity to spare, so the check digit costs nothing.

In V1 (frontend only), IDs are generated in a mock service. In V2, **only the server** generates IDs. The browser never does.

---

## 6. Documents required for verification (India)

Checklist for the dummy upload screens. Before claiming legal accuracy in a report, verify each item against current rules.

| Applicant | Required | Optional |
|---|---|---|
| **Patient** | Photo, mobile (OTP), one photo ID: **masked Aadhaar** (only last 4 digits visible; never store the full number) / PAN / Voter ID / Passport / Driving Licence, address proof | Existing ABHA number, emergency contact |
| **Hospital** | Registration under the Clinical Establishments Act or the state Act (Karnataka: **KPME** registration), PAN of the entity, authorised signatory's ID + authorisation letter, address proof | GSTIN, NABH accreditation, HFR ID |
| **Doctor** (uploaded by hospital) | **NMC / State Medical Council registration certificate + number**, MBBS degree, photo ID, photo | PG degree, HPR ID |
| **Laboratory** | Clinical establishment / KPME registration, registration of the signing pathologist, PAN | NABL accreditation, GSTIN |
| **Pharmacy** | **Retail drug licence (Form 20 & 21)**, registered pharmacist's State Pharmacy Council certificate, GSTIN, PAN | - |
| **Insurer / TPA** | **IRDAI registration certificate** (insurer) or TPA licence, CIN/PAN, authorised signatory's ID + letter | - |

---

## 7. V1 scope (what ships first)

**In:**
- One React + TS app with a section per panel (`/admin`, `/patient`, `/hospital`, `/doctor`, `/lab`, `/pharmacy`, `/insurance`) and the public site
- `mock-data/` seed file: a fictional brand world (fake people, fake hospitals; no real institutions, no real doctors)
- A **data-service layer**: every screen calls `api.patients.get()` and so on, never `localStorage` directly. In V1 the implementation is mock (in-memory, persisted to `localStorage`). In V2 we swap in the real API without touching screens. **This is the single biggest fix over the old repo.**
- Card design, rendered in React from the spec in `designcard.md`
- Simulated OTP delivered to an on-screen **Phone Simulator** labelled DEMO (see `design.md` §3.2). No pretending it is real SMS.

**Out (V2+):** real backend, real OTP/SMS, file storage, AI summary, ABHA linking, NFC, payments.

---

## 8. Documentation plan

The full index is in `README.md`. Requirement IDs live in each panel's `workflow.md` (no separate SRS, so requirements sit next to their workflows and aren't duplicated). Order of review: vision → plan → architecture → design → designcard → database → connection → security → deployment → panels in build order.

## 9. Not doing (and why)

- **Government look-alike branding.** Illegal (State Emblem Act, 2005) and an instant credibility kill.
- **Medical data inside the QR.** Can't be revoked, and anyone with a photo of the card can read it.
- **Separate app per panel.** One solo builder: one app, shared components, one deploy.
- **AI that diagnoses.** AI only summarises existing records, with sources.
- **Insurer free search.** That is the abuse case patients fear most.
