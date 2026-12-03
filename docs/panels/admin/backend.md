# Platform Admin — backend.md

> All endpoints require role `platform_admin`. Base `/api/v1/admin`.

## Endpoints

| Method | Path | Request | Response | Req |
|---|---|---|---|---|
| GET | `/dashboard` | — | `{pending: {byType}, doctorsPending, printQueued, breakGlassOpen, totals}` | ADM-01 |
| GET | `/applications` | `?type&status&q&from&to&page&pageSize&sort` | `Page<ApplicationListItem>` | ADM-02 |
| GET | `/applications/:id` | — | `Application + documents[] + history[]` | ADM-03 |
| POST | `/applications/:id/claim` | `{takeOver?: boolean, reason?}` | `Application(under_review)` | ADM-03 |
| POST | `/applications/:id/request-info` | `{flaggedFields[], flaggedDocs[], note}` | `Application(needs_info)` | ADM-04 |
| POST | `/applications/:id/reject` | `{reasonCode, note}` | `Application(rejected)` | ADM-04 |
| GET | `/applications/:id/duplicates` | — | `{matches: PatientIdentity[]}` | ADM-05 |
| POST | `/applications/:id/approve` | `{checklist: string[], duplicateOverride?: {reason}}` | Patient: `{patientId, healthId, card}` · Org: `{orgId, orgCode, adminUserId}` | ADM-05, 06 |
| GET | `/doctors/pending` | `?page` | `Page<DoctorReviewItem>` | ADM-07 |
| POST | `/doctors/:id/approve` | `{checklist[], registerChecked: true, note?}` | `{doctorId}` | ADM-07 |
| POST | `/doctors/:id/reject` | `{reasonCode, note}` | `Doctor(rejected)` | ADM-07 |
| GET | `/cards/print-queue` | `?status` | `Page<CardPrintItem>` | ADM-08 |
| POST | `/cards/print-status` | `{cardIds[], status, courier?, awb?}` | `{updated}` | ADM-08 |
| GET | `/cards/:id/print-file` | `?format=png|pdf` | file (contains token QR: short-lived, admin only) | ADM-08 |
| POST | `/patients/:id/card/block` | `{reason, note}` | `Card(blocked)` | ADM-09 |
| POST | `/patients/:id/card/replace` | `{reason}` | `{oldCard, newCard}` | ADM-09 |
| GET | `/directory/:entity` | `?q&status&page` | `Page<…>` (patients: identity fields only) | ADM-10 |
| POST | `/directory/:entity/:id/suspend` | `{reason}` | entity | ADM-10 |
| POST | `/directory/:entity/:id/reactivate` | `{reason}` | entity | ADM-10 |
| GET | `/audit` | `?patientHealthId&actorUserId&orgId&action&from&to&page` | `Page<AuditLog>` | ADM-11 |
| GET | `/audit/export` | same filters | CSV | ADM-11 |
| GET | `/break-glass` | `?status=open|reviewed` | `Page<BreakGlassEvent>` | ADM-12 |
| POST | `/break-glass/:grantId/review` | `{outcome: 'justified'|'escalate', note}` | event | ADM-12 |
| GET | `/anomalies` | — | `Anomaly[]` | ADM-13 |
| POST | `/dev/reset` | — | 204 (**mock / non-prod only**) | ADM-14 |

## Approve logic (transaction in V2)

**Patient:**
1. Validate application `under_review`, checklist complete.
2. Duplicate check; if matches and no `duplicateOverride` → `CONFLICT` with matches.
3. Generate Health ID (`ids.generateHealthId()`: 13 CSPRNG digits, first 1–9, weak-pattern rejection, Verhoeff, uniqueness loop).
4. Insert `patients` (from payload), link/create `users` (mobile), add role `patient`.
5. Move documents to `owner_type=patient`.
6. Create card: serial = next `NB-` sequence, token = 128-bit random, store `sha256(token + pepper)`, `status=active`, `print_status=queued`.
7. Application → `approved`, `result_ref={patientId}`.
8. Audit `application.approved`, `patient.created`, `card.issued`; notify applicant (SMS + in-app).

**Org:** org_code = type prefix + 7 random digits + Verhoeff; insert org; create signatory user with `org_admin`; notify.

**Doctor:** look up existing doctor by `(council, registration_number)`: if active → add affiliation only; else assign Doctor ID (`^[1-5]` first digit + 8 random + Verhoeff), `doctors.status=active`, affiliation `active`, role `doctor` for that org.

## Permission notes

- Admin endpoints never return clinical tables. The patient directory returns: name, Health ID, age, sex, mobile (masked), card status, created date.
- Suspending an org: `organizations.status=suspended`, all `user_roles` for that org → `revoked`, all `access_grants` for that org → `revoked_at=now`.

## Audit events

`application.claimed|info_requested|rejected|approved`, `patient.created`, `org.created`, `doctor.approved|rejected`, `card.issued|blocked|replaced|print_status_changed`, `entity.suspended|reactivated`, `breakglass.reviewed`, `audit.exported`.
