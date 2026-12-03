# HealthCard - connection.md (how the panels connect)

> Panels never talk to each other directly. They all read and write the **same record** through the data-service layer (`api.*`). This file defines the shared contract, the consent handshake and every cross-panel flow.

---

## 1. Topology

```
 Public ─┐
 Admin  ─┤
 Patient─┤                    ┌──────────────────────────┐
 Hospital┼──► api.* (data ──► │ V1: mock store (browser) │
 Doctor ─┤    service layer)  │ V2: Express API → Postgres│
 Lab    ─┤                    └──────────────────────────┘
 Pharmacy┤          ▲                     │
 Insurance┘         └──── change events ──┘  (V1: BroadcastChannel, V2: polling → SSE later)
```

### 1.1 Data-service namespaces

Every panel's `backend.md` lists its endpoints. They group into these namespaces (`services/api/index.ts`):

| Namespace | Responsibility | Main callers |
|---|---|---|
| `api.auth` | login, OTP login, logout, session, switch context | all |
| `api.applications` | create/submit/track/review applications, upload docs | Public, Admin, Hospital (doctor add) |
| `api.ids` | generate/validate Health, Doctor, Org IDs (server-only in V2) | Admin (internal) |
| `api.cards` | issue, resolve token, block, replace, card events | Admin, Patient, Public, providers |
| `api.patients` | profile, search (by Health ID), summary, timeline | Patient, providers |
| `api.access` | request OTP, verify OTP, approve in app, grants, revoke, break-glass | providers, Patient |
| `api.encounters` | OPD/IPD visits, notes, diagnoses, vitals | Hospital, Doctor |
| `api.prescriptions` | create, amend, list, active list | Doctor, Patient, Pharmacy |
| `api.dispensing` | dispense full/partial | Pharmacy |
| `api.labs` | orders, reports, results | Doctor, Lab, Patient |
| `api.admissions` | admit, rounds, transfer, discharge | Hospital |
| `api.documents` | upload, get signed URL/view | all |
| `api.orgs` | org profile, staff, doctors (affiliations) | Admin, org admins |
| `api.claims` | claims, patient share, verification | Insurance, Patient |
| `api.audit` | audit queries | Admin, Patient (own) |
| `api.notifications` | list, mark read | all |

### 1.2 Request context
Every call carries a **context**: `{ userId, role, orgId | null }`. V1: from the Zustand session store. V2: from the JWT. The service checks permission against `packages/shared/src/permissions` before touching data.

### 1.3 Errors (same codes in mock and API)

| Code | HTTP (V2) | Meaning | UI behaviour |
|---|---|---|---|
| `UNAUTHENTICATED` | 401 | Not logged in / session expired | Redirect to login |
| `FORBIDDEN` | 403 | Role can't do this | Error banner |
| `NO_GRANT` | 403 | No active consent for this patient/scope | Open `OtpRequestDialog` |
| `GRANT_EXPIRED` | 403 | Consent ended | ConsentBar "Access ended", hide data |
| `NOT_FOUND` | 404 | | EmptyState |
| `VALIDATION` | 422 | Zod error, `details[]` per field | Field errors |
| `CONFLICT` | 409 | Duplicate (e.g. active card exists) | Banner with existing item link |
| `RATE_LIMITED` | 429 | Too many OTPs/lookups | Banner with retry time |
| `CARD_INACTIVE` | 410 | Blocked/replaced card scanned | "Card not active" screen |

Response shape: `{ data }` or `{ error: { code, message, details? } }`.

---

## 2. The consent handshake (core flow)

Used by Hospital, Doctor, Lab and Pharmacy before seeing more than identity.

```mermaid
sequenceDiagram
  participant P as Provider panel
  participant S as api (service)
  participant Ph as Patient phone / app
  P->>S: cards.resolve(token) or patients.findByHealthId(id)
  S-->>P: identity only (name, photo, age/sex, Health ID) + audit card.scanned_provider
  P->>P: Staff confirms "this is the person in front of me"
  P->>S: access.requestOtp({patientId, purpose, scopes})
  S->>Ph: SMS "OTP 482913 for Nandi Care - Dr. Farhan, consultation, 60 min" (+ in-app approval card)
  alt OTP path
    Ph-->>P: patient tells OTP
    P->>S: access.verifyOtp(requestId, otp)
  else App path
    Ph->>S: access.approve(requestId)  (patient taps Approve)
  end
  S-->>P: grant {scopes, expiresAt}  + audit grant.created
  P->>S: patients.getSummary(patientId)
  S->>S: check active grant covers scope
  S-->>P: data + audit patient.read_summary
```

Rules:
- OTP: 6 digits, valid 5 min, max 3 attempts, max 3 OTP sends per patient per 15 min per org.
- The patient can **edit scopes or duration** before approving in the app (not via OTP).
- **Grant expiry:** ConsentBar warns at 5 min; at 0 the provider UI clears patient data and shows "Access ended - request again". An unsaved form is kept as a draft for 10 min tied to the same user, but can't be submitted without a new grant.
- **Revoke:** patient taps "End access" → grant `revoked_at` set → the next provider call returns `GRANT_EXPIRED`.
- **Identity scope without OTP:** a verified provider who scans gets the identity scope automatically, so they can confirm the right person before asking for OTP.

### Author access
An organisation can always read the records **it authored** (e.g. a lab its own reports, a hospital its own discharge summaries), without a new grant. This is needed for amendments, printing duplicates and legal record-keeping. It never extends to records authored by others.

### Break-glass (Doctor only)
Patient unconscious or unable to consent → doctor selects "Emergency access", types a reason (min 20 characters) → grant `kind=break_glass`, scopes `identity, summary`, 30 min → patient gets a notification immediately → the action appears in Admin's break-glass review queue (`ADM-12`).

### Admission grant
When a hospital admits a patient after OTP, the grant lasts until discharge + 24 h, so nurses don't need a new OTP every shift.

---

## 3. Cross-panel flows

Each row: who triggers → what is written → who sees it, and where.

| # | Flow | Trigger (panel, req) | Writes | Appears in |
|---|---|---|---|---|
| F1 | Patient application | Public `PUB-05` | `applications(type=patient)`, `documents` | Admin review queue `ADM-03`; status page `PUB-09` |
| F2 | Org application | Public `PUB-06` | `applications(type=hospital/lab/pharmacy/insurer)` | Admin `ADM-03` |
| F3 | Approve patient | Admin `ADM-05` | `patients` (+Health ID), `health_cards(active)`, `users`, notification | Applicant status page; Patient app login; card in Admin print queue |
| F4 | Approve org | Admin `ADM-06` | `organizations(active)`, org admin `users` + `user_roles` | Org can log into its panel |
| F5 | Hospital adds doctor | Hospital `HSP-04` | `applications(type=doctor, sponsor_org_id)`, `doctors(pending)`, `doctor_affiliations(pending)` | Admin `ADM-07`; Hospital doctor list (Pending badge) |
| F6 | Approve doctor | Admin `ADM-07` | `doctors.doctor_id` + `active`, affiliation `active`, `user_roles(doctor)` | Doctor can log in; Hospital list shows Doctor ID |
| F7 | Scan + consent | Any provider | `access_requests`, `access_grants`, `card_events`, audit | Patient: pending request card, then access log |
| F8 | Consultation | Doctor `DOC-07/08` | `encounters`, `clinical_notes`, `diagnoses`, `prescriptions`, `lab_orders` | Patient timeline; Pharmacy (active Rx); Lab (orders); Hospital (visit list) |
| F9 | OPD registration | Hospital `HSP-06` | `encounters(opd, open)` assigned to doctor | Doctor's today queue `DOC-03` |
| F10 | Admission / discharge | Hospital `HSP-08/10` | `admissions`, `ward_rounds`, discharge summary document | Patient timeline; Doctor; Insurance (if shared) |
| F11 | Lab result | Lab `LAB-06/07` | `lab_reports`, `lab_results`, `documents(pdf)`, order → `reported` | Doctor (notification + patient lab tab); Patient timeline + Reports |
| F12 | Dispense | Pharmacy `PHR-05` | `dispensations`, `prescriptions.status` | Patient Rx shows "Dispensed at Gulmohar Pharmacy"; Doctor sees status |
| F13 | Claim share | Insurance `INS-03` (request) → Patient `PAT-12` (share) | `insurance_claims(awaiting_patient)`, then `claim_shares` | Insurer case view `INS-05` |
| F14 | Block / replace card | Patient `PAT-10` or Admin `ADM-09` | `health_cards(blocked)`, new card, `card_events` | Old QR → `CARD_INACTIVE`; Admin print queue |
| F15 | Amend a record | Authoring panel | New row with `supersedes_id`; old → `amended` | All viewers see "Amended" badge + history |
| F16 | Patient revokes access | Patient `PAT-09` | `access_grants.revoked_at` | Provider ConsentBar → "Access ended" |

---

## 4. Change events (keeps panels in sync)

Every write emits a domain event `{ type, patientId?, orgId?, entityId, at }`.

| Event | Query keys invalidated |
|---|---|
| `application.*` | `applications`, `application(id)` |
| `card.*` | `card(patientId)`, `publicScan(token)` |
| `grant.created/revoked/expired` | `grants(patientId)`, `access(patientId)` |
| `encounter.*`, `rx.*`, `lab.*`, `admission.*` | `timeline(patientId)`, `summary(patientId)`, panel lists |
| `dispense.created` | `rx(patientId)`, `pharmacyHistory` |
| `claim.*` | `claims`, `claim(id)` |
| `notification.created` | `notifications(userId)`, PhoneSimulator |

- **V1:** mock store posts events on `BroadcastChannel('healthcard')`; the `useSyncEvents()` hook in the app root invalidates TanStack Query keys. Two tabs stay in sync.
- **V2:** TanStack Query refetches on focus + 15 s polling on live screens (queue boards, pending requests). Server-Sent Events are a V3 upgrade.

---

## 5. Notifications matrix

| Event | Patient | Provider | Admin |
|---|---|---|---|
| Application submitted / needs info / approved / rejected | SMS + in-app | - | queue badge |
| OTP access request | SMS (OTP) + in-app approve card | - | - |
| Someone viewed my record | in-app (daily digest option) | - | - |
| Break-glass used | SMS + in-app, immediate | - | review queue |
| New prescription / lab report | in-app | Doctor: in-app (lab report for their order) | - |
| Card blocked / replacement dispatched | SMS + in-app | - | print queue |
| Claim share requested | SMS + in-app | - | - |
| Doctor approved / rejected | - | Hospital org admin: in-app | - |

V1: SMS = PhoneSimulator entry. Email is out of scope until V2.

---

## 6. Versioning the contract

- Endpoint paths are versioned: `/api/v1/...`.
- Types and Zod schemas live only in `packages/shared`. Changing one is a contract change → update the relevant `backend.md` and `database.md` in the same commit.
