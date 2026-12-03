# Patient - backend.md

> Role `patient`; every endpoint is scoped to **the caller's own** `patient_id` (derived from session, never from the request). Base `/api/v1/me`.

## Endpoints

| Method | Path | Request | Response | Req |
|---|---|---|---|---|
| GET | `/` | - | `PatientProfile` (full, unmasked) | PAT-02, 13 |
| PATCH | `/` | `{email?, address?, emergencyContact?, publicProfile?}` | `PatientProfile` | PAT-13 |
| POST | `/corrections` | `{field: 'full_name'|'dob'|'sex', newValue, documentId}` | `CorrectionRequest` | PAT-13 (P1) |
| POST | `/allergies` | `{substance, severity, note?}` | `Allergy(source=patient_reported)` | PAT-13 |
| GET | `/home` | - | `{pendingRequests[], activeRx[], recent[], unread}` | PAT-02 |
| GET | `/timeline` | `?types&orgId&from&to&q&cursor` | `{items: TimelineItem[], nextCursor}` | PAT-04 |
| GET | `/encounters/:id` | - | `EncounterDetail` (+ versions) | PAT-05 |
| GET | `/prescriptions` | `?status=active|past` | `Prescription[]` with items + dispensations | PAT-06 |
| GET | `/prescriptions/:id/pdf` | - | PDF | PAT-06 |
| GET | `/lab-reports` | `?test` | `LabReport[]` | PAT-07 |
| GET | `/lab-reports/:id` | - | `LabReport + results + documentUrl` | PAT-07 |
| GET | `/lab-trends/:testCode` | - | `{points: {date, value, unit, flag}[]}` | PAT-07 |
| GET | `/card` | - | `{card, printTracking, qrUrl}` | PAT-03 |
| GET | `/card/history` | - | `Card[] + events` | PAT-03 |
| POST | `/card/report` | `{reason: 'lost'|'stolen'|'damaged', otp}` | `{blocked: Card, replacement: Card}` | PAT-10 |
| GET | `/access/requests` | `?status=pending` | `AccessRequest[]` | PAT-08 |
| POST | `/access/requests/:id/approve` | `{scopes?, durationMinutes?}` (subset only) | `AccessGrant` | PAT-08 |
| POST | `/access/requests/:id/reject` | - | `AccessRequest(rejected)` | PAT-08 |
| GET | `/access/grants` | `?active=true` | `AccessGrant[]` | PAT-09 |
| POST | `/access/grants/:id/revoke` | - | `AccessGrant` | PAT-09 |
| GET | `/access/log` | `?from&to&cursor` | `AuditEntryForPatient[]` | PAT-11 |
| GET | `/claims` | - | `ClaimRequest[]` | PAT-12 |
| POST | `/claims/:id/share` | `{encounterIds[], documentIds[], expiresAt}` | `ClaimShare` | PAT-12 |
| POST | `/claims/shares/:id/revoke` | - | `ClaimShare` | PAT-12 |
| GET | `/notifications` | `?cursor` | `Notification[]` | PAT-14 |
| POST | `/notifications/:id/read` | - | 204 | PAT-14 |

## Rules

- **Read-only clinical data:** no POST/PATCH/DELETE exists for encounters, prescriptions, lab reports or admissions under `/me`.
- Approve: requested scopes ⊇ approved scopes; `identity` always included; `durationMinutes ≤ requested`; request must be `pending` and not expired.
- Card report: OTP re-confirmation; transaction blocks the active card, creates the new card (new serial + token, `print_status=queued`), writes `card_events`, notifies.
- Claim share: every `encounterId`/`documentId` must belong to this patient; `expiresAt ≤ now + 90 days`.
- Access log view hides internal fields; shows actor name, role, org, action label, time. Public scans appear as "Card scanned (public view)".

## Audit events

`patient.profile_updated`, `allergy.self_reported`, `grant.approved|rejected|revoked`, `card.reported_lost|blocked|replaced`, `claim.shared|share_revoked`. Patient reading their own data is **not** audited (noise); provider reads are.

## Tables touched

`patients`, `allergies`, `encounters` and children (read), `prescriptions`, `dispensations`, `lab_reports`, `lab_results`, `documents`, `health_cards`, `card_events`, `access_requests`, `access_grants`, `audit_logs`, `insurance_claims`, `claim_shares`, `notifications`.
