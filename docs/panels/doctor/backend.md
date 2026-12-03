# Doctor — backend.md

> Role `doctor`, `doctors.status=active`, affiliation `active` for the session's `orgId`. Base `/api/v1/doctor`.

## Endpoints

| Method | Path | Request | Response | Req |
|---|---|---|---|---|
| GET | `/me` | — | `{doctor, affiliations[]}` | DOC-01, 15 |
| GET | `/dashboard` | — | `{waiting, seenToday, newLabResults[], followUpsToday[], activeGrants[]}` | DOC-02 |
| GET | `/queue` | `?date` | `QueueItem[]` (this doctor, this org) | DOC-03 |
| POST | `/queue/call-next` | — | `{encounter, hasGrant}` | DOC-03 |
| POST | `/scan` | `{token}` or `{healthId}` | `PatientIdentity` | DOC-04 |
| POST | `/access/request` | `{patientId, purpose:'consultation', scopes?, durationMinutes?}` | `{requestId, expiresAt}` | DOC-04 |
| POST | `/access/verify` | `{requestId, otp}` | `AccessGrant` | DOC-04 |
| POST | `/access/extend` | `{grantId}` | `{requestId}` (new request) | DOC-05 |
| POST | `/access/break-glass` | `{patientId, reason}` (≥ 20 chars) | `AccessGrant(kind=break_glass)` | DOC-13 |
| GET | `/patients/:id/summary` | — | `PatientSummary` (allergies, conditions, activeMeds, lastVitals, recentEncounters, abnormalLabs) | DOC-05 |
| GET | `/patients/:id/timeline` | `?types&cursor` | `TimelineItem[]` | DOC-05 |
| GET | `/patients/:id/lab-reports` | — | `LabReport[]` with results | DOC-05 |
| GET | `/patients/:id/documents` | — | `Document[]` (signed URLs) | DOC-05 |
| POST | `/patients/:id/consultations` | `ConsultationPayload` (see below) | `{encounter, note, diagnoses[], prescription?, labOrder?, vitals?}` | DOC-06…10 |
| POST | `/records/:type/:id/amend` | `{patch, reason}` | new version | DOC-11 |
| POST | `/records/:type/:id/entered-in-error` | `{reason}` | updated status | DOC-11 |
| POST | `/patients/:id/admit-request` | `{reason, wardType?}` | `AdmissionRequest` → hospital | DOC-12 |
| POST | `/admissions/:id/discharge` | `DischargePayload` | `Admission(discharged)` | DOC-12 |
| GET | `/patients/:id/ai-summary` | — | `{sections[{text, sourceRefs[]}], generatedAt, model}` | DOC-14 (V3) |
| GET | `/recent-patients` | — | `PatientIdentity[]` (active grants only) | DOC-15 |

### `ConsultationPayload`
```ts
{
  encounterId?: string;              // from queue; else server creates an OPD encounter
  identityConfirmed: true;
  vitals?: Vitals;
  note: { complaint: string; history?: string; examination?: string; plan?: string };
  diagnoses: { text: string; icd10?: string; kind: 'provisional' | 'final' }[];
  prescription?: { items: RxItem[]; notes?: string; validDays?: number;
                   overrides?: { itemIndex: number; warning: string; reason: string }[] };
  labOrder?: { tests: { code: string; name: string }[]; priority: 'routine' | 'urgent'; notes?: string };
  followUpOn?: string;               // ISO date
  draftId?: string;
}
```

## Rules

- Every patient endpoint checks an active grant (`consent`, `admission` for this org, or `break_glass`) covering the scope: summary→`summary`, timeline→`encounters`, lab→`lab`, documents→`documents`, consultation write→`encounters`+`prescriptions`(if Rx)+`lab`(if order).
- **Break-glass grants:** read `identity, summary` only; writes limited to vitals + note; `prescription` and `labOrder` rejected (`FORBIDDEN`).
- `POST consultations` is **one transaction**: create/close encounter, note, diagnoses, vitals, prescription (`rx_no` generated, `status=active`, `valid_until = issued + validDays (default 30)`), lab order (`status=ordered`). Server re-runs allergy and duplicate checks; an unresolved allergy warning without an override reason → `VALIDATION`.
- Amend: only the original author (or the same org's doctor for `entered_in_error`); creates a new row with `supersedes_id`, sets old `record_status=amended`.
- Rate limits: `access/request` 3 per patient per 15 min; `scan` 20/min per doctor.
- AI summary (V3): server builds the prompt from **already-granted** data only, strips identifiers, stores nothing extra, returns source references; disabled for break-glass grants.

## Audit events

`card.scanned_provider`, `grant.requested|created|extended`, `grant.break_glass`, `patient.read_summary|read_timeline|read_lab|read_documents`, `consultation.signed`, `rx.created`, `lab_order.created`, `record.amended|entered_in_error`, `ai.summary_generated`.

## Tables touched

`doctors`, `doctor_affiliations`, `encounters`, `clinical_notes`, `diagnoses`, `vitals`, `prescriptions`, `prescription_items`, `lab_orders`, `lab_order_items`, `admissions`, `access_requests`, `access_grants`, `audit_logs`, `notifications`.
