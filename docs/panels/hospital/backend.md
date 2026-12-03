# Hospital - backend.md

> Roles `org_admin`, `front_desk`, `nurse` of an org with `type=hospital`. `orgId` always comes from the session context. Base `/api/v1/hospital`.

## Endpoints

| Method | Path | Roles | Request | Response | Req |
|---|---|---|---|---|---|
| GET | `/dashboard` | all | - | `{opdToday, waiting, admitted, bedsFree, byDoctor[], doctorsPending}` | HSP-02 |
| GET | `/doctors` | admin, desk | `?status` | `DoctorWithAffiliation[]` | HSP-03 |
| POST | `/doctors` | admin | `AddDoctorPayload` | `{applicationId, doctor(pending)}` or `{affiliationRequestId}` if already active elsewhere | HSP-04 |
| POST | `/doctors/:applicationId/documents` | admin | multipart `{kind, file}` | `Document` | HSP-04 |
| POST | `/doctors/:applicationId/resubmit` | admin | `{payload}` | `Application(submitted)` | HSP-04 |
| GET | `/staff` | admin | - | `Staff[]` | HSP-05 |
| POST | `/staff` | admin | `{name, mobile, role: 'front_desk'|'nurse'}` | `Staff` | HSP-05 |
| POST | `/staff/:userId/deactivate` | admin | `{reason}` | `Staff` | HSP-05 |
| POST | `/scan` | admin, desk, nurse | `{token}` or `{healthId}` | `PatientIdentity` | HSP-06 |
| POST | `/access/request` | admin, desk | `{patientId, purpose, scopes?, granteeDoctorId?}` | `{requestId, expiresAt}` | HSP-06, 08 |
| POST | `/access/verify` | admin, desk | `{requestId, otp}` | `AccessGrant` | HSP-06, 08 |
| POST | `/opd` | admin, desk | `{patientId, departmentId, doctorId, identityOnly?: boolean}` | `Encounter + token` | HSP-06 |
| GET | `/opd/queue` | admin, desk | `?doctorId&date` | `QueueItem[]` | HSP-07 |
| PATCH | `/opd/:encounterId` | admin, desk | `{position?, doctorId?, status?: 'cancelled', reason?}` | `QueueItem` | HSP-07 |
| GET | `/wards` | all | - | `Ward[] with beds[]` | HSP-08, 09 |
| POST | `/admissions` | admin, desk | `{patientId, wardId, bedId, admittingDoctorId, reason, fromEncounterId?}` | `Admission` | HSP-08 |
| GET | `/admissions/:id` | all (grant) | - | `AdmissionDetail` | HSP-09 |
| POST | `/admissions/:id/vitals` | nurse, admin | `VitalsPayload` | `Vitals` | HSP-09 |
| POST | `/admissions/:id/rounds` | nurse, admin | `{note, vitalsId?}` | `WardRound` | HSP-09 |
| POST | `/admissions/:id/transfer` | admin, desk, nurse | `{wardId, bedId, reason}` | `Admission` | HSP-09 |
| POST | `/admissions/:id/discharge` | admin (or doctor via Doctor API) | `DischargePayload` (+ documentId) | `Admission(discharged)` | HSP-10 |
| POST | `/patients/:patientId/documents` | all (grant `documents`) | multipart `{kind, file, encounterId?, recordedAt}` | `Document` | HSP-11 |
| GET | `/patients/:patientId/summary` | all (grant `summary`) | - | `PatientSummary` | HSP-12 |
| GET | `/patients/:patientId/timeline` | all (grant `encounters`) | `?cursor` | `TimelineItem[]` | HSP-12 |
| GET/PATCH | `/profile` | admin | `{address?, contact?, departments?}` | `Organization` | HSP-13 |
| GET | `/access-log` | admin | `?from&to&userId&patientHealthId` | `AuditLog[]` (this org only) | HSP-14 |

## Rules

- **Scan** returns identity only and writes `card.scanned_provider`. A blocked card returns `CARD_INACTIVE`.
- `POST /opd` with `identityOnly=false` requires an active grant for the patient (purpose consultation). With `identityOnly=true` the encounter is created and flagged; the doctor must obtain consent before reading.
- Admission grant: `kind=admission`, grantee = **org** (all active staff + affiliated doctors of this hospital), `expires_at = null` until discharge, then set to `discharged_at + 24h`.
- Bed assignment uses a uniqueness constraint on `(bed_id) where status='admitted'` → `CONFLICT` on race.
- Discharge closes the admission and its encounter in one transaction; it notifies the patient and creates a timeline item.
- A nurse cannot create OPD visits, add doctors or manage staff (`FORBIDDEN`).

## Audit events

`card.scanned_provider`, `grant.requested|created`, `encounter.opd_created|cancelled|reassigned`, `admission.created|transferred|discharged`, `vitals.created`, `round.created`, `document.uploaded`, `doctor.add_requested`, `staff.added|deactivated`, `patient.read_summary|read_timeline`.

## Tables touched

`doctors`, `doctor_affiliations`, `applications`, `documents`, `users`, `user_roles`, `encounters`, `admissions`, `ward_rounds`, `vitals`, `access_requests`, `access_grants`, `card_events`, `audit_logs`, `notifications`. Plus a small `wards`/`beds` config (V2: tables `wards(id, org_id, name)`, `beds(id, ward_id, label)`; V1: in the org's seed config).
