# HealthCard - database.md (common to all panels)

> The single data model. V1 mock data, V2 PostgreSQL (Prisma) and the TypeScript types in `packages/shared/src/types` must all match this file.

---

## 1. Rules

1. **IDs:** every table has `id` = **UUIDv7** (internal, time-ordered). Clinical, consent and audit tables also carry `patient_id` and use `(patient_id, id)` as the key: `patient_id` is the future shard key (see `system-design.md` §3, §13). Human IDs (`health_id`, `doctor_id`, `org_code`, `serial`) are separate unique columns. Never expose the UUID as something a person types.
2. **Timestamps:** `created_at`, `updated_at` (UTC) on every table. Clinical tables also have `recorded_at` (when it clinically happened), which may differ from `created_at` (when it was entered).
3. **Append-only clinical data.** Clinical tables are never updated or deleted. A correction inserts a new row with `supersedes_id` → old row and `amend_reason`; the old row gets `status = 'amended'` (the only allowed update).
4. **Provenance:** every clinical row has `patient_id`, `org_id` (source), `author_user_id`, `recorded_at`.
5. **Soft status, not delete,** for accounts, orgs, cards.
6. **Naming:** `snake_case` in DB, `camelCase` in TypeScript (Prisma maps them).

---

## 2. Entity map

```
users ─┬─< user_roles >── organizations ──< org_staff
       │                      │
       ├── patients ──< health_cards ──< card_events
       │      │
       │      ├──< allergies / conditions / vitals
       │      ├──< encounters ──┬──< clinical_notes
       │      │                 ├──< diagnoses
       │      │                 ├──< prescriptions ──< prescription_items
       │      │                 │          └──< dispensations
       │      │                 ├──< lab_orders ──< lab_order_items
       │      │                 └──< admissions ──< ward_rounds
       │      ├──< lab_reports ──< lab_results
       │      ├──< documents
       │      ├──< access_requests ── access_grants
       │      └──< claim_shares >── insurance_claims
       │
       └── doctors ──< doctor_affiliations >── organizations

applications ──< documents (kyc)        audit_logs     notifications
```

---

## 3. Identity and accounts

### `users`: anyone who can log in
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | |
| mobile | varchar(10) unique | Indian 10-digit, starts 6–9 |
| email | varchar null unique | |
| password_hash | text null | Staff and admins; patients may be OTP-only |
| status | enum `user_status` | `active`, `suspended`, `disabled` |
| last_login_at | timestamptz null | |

### `user_roles`
| Field | Type | Notes |
|---|---|---|
| user_id | uuid FK users | |
| role | enum `role` | see `02-architecture.md` §4 |
| org_id | uuid FK organizations null | null for `patient`, `platform_admin` |
| status | enum | `active`, `revoked` |
| | | PK (user_id, role, org_id) |

### `patients`
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | |
| user_id | uuid FK users unique null | null until the patient claims the account |
| health_id | char(14) unique | `^[1-9]\d{13}$` + Verhoeff valid |
| full_name | varchar(120) | As on ID document |
| name_local | varchar(120) null | Native script (V2) |
| dob | date null | |
| dob_estimated | boolean default false | true when only year/age known |
| sex | enum `sex` | `M`, `F`, `O` |
| blood_group | enum `blood_group` null | `A+ A- B+ B- AB+ AB- O+ O-` |
| photo_url | text null | |
| address | jsonb | `{line1, line2, city, district, state, pincode}` |
| emergency_contact | jsonb null | `{name, relation, mobile}` |
| public_profile | jsonb | `{show_emergency_contact: bool, show_allergies: bool}`: controls the public scan page |
| id_proof | jsonb | `{type, last4}`: **never the full Aadhaar number** |
| status | enum `patient_status` | `active`, `restricted`, `deceased`, `merged` |

### `organizations`
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | |
| org_code | varchar(12) unique | `HSP48217733` (shown `HSP 4821 7733`) |
| type | enum `org_type` | `hospital`, `lab`, `pharmacy`, `insurer` |
| name | varchar(160) | |
| registration | jsonb | `{act, number, authority, valid_till}`; type-specific (drug licence no., IRDAI reg no., …) |
| address | jsonb | |
| contact | jsonb | `{phone, email, signatory_name}` |
| status | enum `org_status` | `pending`, `active`, `suspended`, `closed` |
| verified_at, verified_by | timestamptz, uuid | |

### `org_staff`
Convenience view over `user_roles` with display data: `id, org_id, user_id, display_name, role, department, status, added_by`.

### `doctors`
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | |
| doctor_id | char(10) unique null | Assigned **on approval**. `^[1-5]\d{9}$` + Verhoeff |
| user_id | uuid FK users | |
| patient_id | uuid FK patients null | If the doctor also holds a Health card |
| full_name | varchar(120) | |
| council | varchar(80) | "National Medical Commission" / "Karnataka Medical Council" … |
| registration_number | varchar(40) | |
| registration_year | int | |
| qualifications | text[] | `{MBBS, MD (Medicine)}` |
| specialization | varchar(80) | |
| status | enum `doctor_status` | `pending`, `active`, `rejected`, `suspended` |
| verified_at, verified_by | | |

### `doctor_affiliations`
`id, doctor_id, org_id, department, opd_days text[], status (pending|active|ended), added_by_user_id`

---

## 4. Applications and documents

### `applications`
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | |
| ref_no | varchar(16) unique | `APP-2026-000123`, shown to applicant for tracking |
| type | enum `application_type` | `patient`, `hospital`, `lab`, `pharmacy`, `insurer`, `doctor` |
| submitted_by_user_id | uuid null | Applicant user (or hospital staff user if hospital-sponsored doctor) |
| sponsor_org_id | uuid null | Null for independent doctor applications; Hospital ID if added by a hospital |
| payload | jsonb | The form data, validated by the type's Zod schema |
| status | enum `application_status` | `draft`, `submitted`, `under_review`, `needs_info`, `approved`, `rejected` |
| reviewer_user_id | uuid null | |
| review_notes | text null | Visible to applicant when `needs_info`/`rejected` |
| result_ref | jsonb null | On approval: `{patient_id}` / `{org_id}` / `{doctor_id}` |
| submitted_at, decided_at | | |

### `documents`: every uploaded file
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | |
| owner_type | enum | `application`, `patient`, `encounter`, `lab_report`, `prescription`, `claim` |
| owner_id | uuid | |
| patient_id | uuid null | Set for clinical documents (drives access checks) |
| kind | enum `document_kind` | `photo`, `id_proof`, `address_proof`, `registration_certificate`, `degree`, `drug_licence`, `irdai_certificate`, `authorisation_letter`, `lab_report_pdf`, `prescription_scan`, `discharge_summary`, `other` |
| file_name, mime_type, size_bytes | | Limits: PDF/JPG/PNG, ≤ 5 MB |
| storage_key | text | V1: data URL in mock store; V2: bucket path |
| sha256 | char(64) | Duplicate detection |
| uploaded_by_user_id, org_id | | |
| verification | enum | `unverified`, `verified`, `rejected` (KYC docs) |

---

## 5. Cards

### `health_cards`
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | |
| patient_id | uuid FK | |
| serial | varchar(12) unique | `NB-000001` |
| token_hash | char(64) unique | sha256 of the QR token (V1 mock may store the token itself) |
| template_version | varchar(8) | `v1` |
| status | enum `card_status` | `pending`, `active`, `blocked`, `replaced` |
| print_status | enum `print_status` | `queued`, `printed`, `dispatched`, `delivered` (physical card only; digital card is usable once `active`) |
| issued_at, activated_at, blocked_at | | |
| block_reason | enum null | `lost`, `stolen`, `damaged`, `admin` |
| | | **Partial unique:** one `active` card per patient |

### `card_events`
`id, card_id, event (issued|activated|blocked|replaced|scanned_public|scanned_provider|scan_rejected), actor_user_id null, meta jsonb, at`

---

## 6. Access and consent

### `access_requests`
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | |
| patient_id | uuid | |
| org_id | uuid | Requesting organisation |
| requester_user_id | uuid | Doctor / staff |
| purpose | enum `access_purpose` | `consultation`, `admission`, `lab_test`, `dispensing`, `emergency` |
| scopes | enum `scope`[] | see §6.3 |
| duration_minutes | int | Defaults by purpose (§6.3) |
| channel | enum | `otp`, `app` |
| otp_hash | text null | |
| otp_attempts | int default 0 | Max 3 |
| status | enum | `pending`, `approved`, `rejected`, `expired`, `cancelled` |
| expires_at | timestamptz | OTP valid 5 min |

### `access_grants`
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | |
| request_id | uuid null | null for break-glass |
| patient_id, org_id | uuid | |
| grantee_user_id | uuid null | The person granted. **null = whole org** (used for `kind=admission`: all active staff + affiliated doctors of that org) |
| kind | enum `grant_kind` | `consent`, `break_glass`, `admission` |
| scopes | scope[] | |
| starts_at, expires_at | timestamptz | |
| revoked_at, revoked_by | null | Patient or system |
| reason | text null | Required for break-glass |

### 6.3 Scopes and defaults

| Scope | Grants read of | Write allowed with it |
|---|---|---|
| `identity` | Name, photo, age/sex, blood group, allergies | - |
| `summary` | Conditions, allergies, active meds, last 5 encounters, vitals | - |
| `encounters` | All encounters, notes, diagnoses | `encounter.write` (doctor, hospital) |
| `prescriptions` | All prescriptions | `prescription.write` (doctor) |
| `prescriptions_active` | Active prescriptions only | `dispense.write` (pharmacy) |
| `lab` | Lab orders + reports | `lab.write` (lab) |
| `documents` | Uploaded documents | `document.write` |
| `admissions` | Admissions + ward rounds | `admission.write` (hospital) |

| Purpose (who) | Default scopes | Default duration |
|---|---|---|
| `consultation` (doctor) | identity, summary, encounters, prescriptions, lab, documents | 60 min |
| `admission` (hospital) | identity, summary, encounters, prescriptions, lab, documents, admissions | until discharge + 24 h |
| `lab_test` (lab) | identity, lab | 24 h |
| `dispensing` (pharmacy) | identity, prescriptions_active | 30 min |
| `emergency` (doctor, break-glass) | identity, summary | 30 min |

Insurers never get grants. They use `claim_shares` (§9).

---

## 7. Clinical records

### `encounters`: one visit / episode
`id, patient_id, org_id, type enum(opd|ipd|emergency|lab_visit|teleconsult), doctor_id null, department, started_at, ended_at null, status enum(open|in_consultation|closed|cancelled), token null (OPD token e.g. D-014), identity_only boolean, chief_complaint, author_user_id, recorded_at, supersedes_id, amend_reason, status_record enum(current|amended|entered_in_error)`

### `clinical_notes`
`id, encounter_id, patient_id, org_id, author_user_id, history, examination, assessment, plan, follow_up_on date null, recorded_at, supersedes_id, amend_reason, record_status`

### `diagnoses`
`id, encounter_id, patient_id, org_id, author_user_id, icd10_code null, text, kind enum(provisional|final), recorded_at, supersedes_id, amend_reason, record_status`

### `allergies`, `conditions`
`id, patient_id, org_id null, author_user_id, substance|name, severity enum(mild|moderate|severe), status enum(active|resolved), source enum(provider_verified|patient_reported), recorded_at, supersedes_id, record_status`

### `vitals`
`id, patient_id, encounter_id null, org_id, author_user_id, recorded_at, bp_systolic, bp_diastolic, pulse, temp_c, spo2, resp_rate, weight_kg, height_cm, glucose_mg_dl null`

### `prescriptions`
| Field | Type | Notes |
|---|---|---|
| id | uuid PK | |
| rx_no | varchar(16) unique | `RX-2026-000045`, printed on paper copy |
| patient_id, encounter_id, org_id, doctor_id | uuid | |
| issued_at | timestamptz | |
| valid_until | date | Default issued + 30 days |
| status | enum `rx_status` | `active`, `partially_dispensed`, `dispensed`, `expired`, `cancelled` |
| notes | text | Advice |
| supersedes_id, amend_reason, record_status | | |

### `prescription_items`
`id, prescription_id, drug_name, generic_name, strength ("500 mg"), form enum(tablet|capsule|syrup|injection|ointment|drops|inhaler|other), dose_pattern ("1-0-1"), timing enum(before_food|after_food|with_food|bedtime|sos), duration_days, quantity, instructions`

### `dispensations`
`id, prescription_id, pharmacy_org_id, pharmacist_user_id, items jsonb [{item_id, qty_dispensed, substituted_with?}], dispensed_at`

### `lab_orders`, `lab_order_items`
`lab_orders: id, order_no, patient_id, encounter_id null, ordering_doctor_id null, org_id, source enum(doctor|walk_in), referring_doctor_name null, priority enum(routine|urgent), status enum(ordered|sample_collected|in_progress|reported|cancelled), ordered_at`
`lab_order_items: id, order_id, test_code, test_name`

### `lab_reports`
`id, report_no, patient_id, lab_org_id, order_id null (walk-in allowed), sample_type, sample_collected_at, reported_at, signed_by_user_id (pathologist), document_id (PDF), status enum(draft|awaiting_signoff|final|amended), supersedes_id, amend_reason`

### `lab_samples`, `lab_tests` (catalogue)
`lab_samples: id, sample_no, order_id, lab_org_id, sample_type, collected_at, collected_by_user_id`
`lab_tests: id, lab_org_id, code, name, sample_type, parameters jsonb [{code, name, unit, ranges:[{sex, age_from, age_to, low, high, text, critical_low, critical_high}]}], tat_hours`

### `lab_results`
`id, report_id, patient_id, test_code, test_name, value_numeric null, value_text null, unit, ref_low null, ref_high null, ref_text null, flag enum(N|L|H|LL|HH|A)`

### `wards`, `beds`
`wards: id, org_id, name, type enum(general|icu|private|pediatric|maternity)` · `beds: id, ward_id, label, status enum(free|occupied|maintenance)`

### `admissions`, `ward_rounds`
`admissions: id, encounter_id, patient_id, org_id, ward_id, bed_id, admitting_doctor_id, admitted_at, discharged_at null, discharge_summary_document_id null, status enum(admitted|transferred|discharged)`
`ward_rounds: id, admission_id, author_user_id, recorded_at, note, vitals_id null`

---

## 8. Audit and notifications

### `audit_logs`: insert-only
| Field | Type | Notes |
|---|---|---|
| id | bigserial | |
| at | timestamptz | |
| actor_user_id | uuid null | null for public scans |
| actor_role | role | |
| org_id | uuid null | |
| patient_id | uuid null | Lets the patient see "who accessed my record" |
| action | varchar(60) | `patient.read_summary`, `rx.create`, `card.block`, `grant.break_glass`… |
| target_type, target_id | | |
| meta | jsonb | No clinical values in meta |
| ip, user_agent | | V2 |

### `notifications`
`id, user_id, channel enum(in_app|sms|email), template, payload jsonb, read_at, created_at`. In V1, SMS notifications appear in the PhoneSimulator.

---

## 9. Insurance

### `insurance_claims`
`id, insurer_org_id, claim_no, policy_no, patient_id, status enum(received|awaiting_patient|verifying|verified|discrepancy|closed), hospital_org_id null, hospital_name null, admitted_on, discharged_on, claimed_amount_paise, handled_by_user_id, created_at`

### `claim_shares`: patient → insurer, per claim
`id, claim_id, patient_id, encounter_ids uuid[], document_ids uuid[], shared_at, expires_at, revoked_at`

The insurer reads only the rows listed in an unexpired, unrevoked share (and child records of shared encounters).

### `claim_checklists`
`claim_id, key enum(identity|hospital|dates|diagnosis_consistent|documents_authentic), result enum(ok|issue|na), note, by_user_id, at`

---

## 10. Enums (single source: `packages/shared/src/types/enums.ts`)

`role, user_status, sex, blood_group, patient_status, org_type, org_status, doctor_status, application_type, application_status, document_kind, card_status, print_status, access_purpose, scope, grant_kind, encounter_type, record_status, rx_status, drug_form, dose_timing, lab_flag, claim_status`

---

## 11. Indexes (V2)

- `patients(health_id)` unique; trigram index on `full_name` for search
- `users(mobile)` unique
- `health_cards(token_hash)` unique; partial unique `(patient_id) where status='active'`
- `access_grants(patient_id, grantee_user_id, expires_at)` where `revoked_at is null`
- `encounters(patient_id, recorded_at desc)`, same for `prescriptions`, `lab_reports`
- `audit_logs(patient_id, at desc)`, `audit_logs(actor_user_id, at desc)`

---

## 12. Seed data plan (V1 mock + V2 seed)

File: `packages/shared/src/seed/index.ts`, typed with the entity types. **All fictional.**

| Entity | Count | Notes |
|---|---|---|
| Platform admin | 1 | `admin@healthcard.health` |
| Hospitals | 3 | Nandi Care Hospital (Bengaluru), Neelgiri Multispeciality (Mysuru), Sahyadri Children's Clinic (Hubballi). Plus 1 `pending` application. |
| Labs | 2 | Pulse Diagnostics, Banyan Labs. Plus 1 pending. |
| Pharmacies | 2 | Gulmohar Pharmacy, Tulsi Medicals |
| Insurers | 1 | Suraksha Health Insurance (fictional) |
| Doctors | 8 | 6 active, 1 pending, 1 rejected; mixed specialities; one also a patient |
| Staff | ~10 | front desk, nurse, lab tech, pathologist, pharmacist, claims officer |
| Patients | 12 | Varied ages (child, adult, elderly with estimated DOB), all blood groups, 2 with allergies, 1 blocked card, 1 pending application |
| Encounters | ~40 | Across 6 months, OPD + 2 admissions |
| Prescriptions | ~30 | Indian generics (Paracetamol 650 mg 1-0-1, Metformin 500 mg, Amlodipine 5 mg…) |
| Lab reports | ~15 | CBC, LFT, HbA1c, Lipid profile, with realistic ranges |
| Claims | 3 | One awaiting patient share, one verified, one discrepancy |
| Audit logs | generated from all of the above | |

IDs in seed data are generated by the same `packages/shared/src/ids` functions, so they all pass validation.
