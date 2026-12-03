# Laboratory - backend.md

> Roles `lab_tech`, `pathologist`, `org_admin` of an org with `type=lab`. Base `/api/v1/lab`.

## Endpoints

| Method | Path | Roles | Request | Response | Req |
|---|---|---|---|---|---|
| GET | `/dashboard` | all | - | `{checkedInToday, pendingResults, awaitingSignoff, publishedToday}` | LAB-02 |
| POST | `/scan` | tech, admin | `{token}` / `{healthId}` | `PatientIdentity` | LAB-03 |
| POST | `/access/request` | tech, admin | `{patientId}` (purpose `lab_test`) | `{requestId, expiresAt}` | LAB-03 |
| POST | `/access/verify` | tech, admin | `{requestId, otp}` | `AccessGrant` | LAB-03 |
| GET | `/patients/:id/open-orders` | tech, admin (grant `lab`) | - | `LabOrder[]` (status `ordered`) | LAB-04 |
| POST | `/patients/:id/walk-in` | tech, admin (grant `lab`) | `{tests[], referringDoctor?}` | `LabOrder(source=walk_in)` | LAB-04 |
| POST | `/samples` | tech | `{orderId, sampleType, collectedAt}` | `Sample {sampleId, label}` + order `sample_collected` | LAB-05 |
| GET | `/worklist` | all | `?tab=collect|results|signoff|published&page` | `Page<WorkItem>` | LAB-05, 06 |
| GET | `/samples/:sampleId/draft` | tech | - | `LabReportDraft` (with catalogue ranges resolved) | LAB-06 |
| PUT | `/samples/:sampleId/draft` | tech | `{results[], remarks?, documentId?}` | `LabReportDraft` | LAB-06 |
| POST | `/samples/:sampleId/submit` | tech | - | `LabReport(awaiting_signoff)` | LAB-06 |
| GET | `/signoff` | pathologist | - | `LabReport[]` | LAB-07 |
| POST | `/reports/:id/sign` | pathologist | `{confirm: true}` | `LabReport(final)` + order `reported` | LAB-07 |
| POST | `/reports/:id/amend` | pathologist | `{results[], reason}` | new `LabReport(final)`; old `amended` | LAB-08 |
| GET | `/reports` | all | `?from&to&status&test&page` | `Page<LabReport>` (this lab only) | LAB-10 |
| GET | `/reports/:id` | all | - | `LabReport + results + document` (author access) | LAB-10, 12 |
| GET/PUT | `/catalogue` | admin | `Test[]` | `Test[]` | LAB-09 |
| GET/POST | `/staff` | admin | `{name, mobile, role, councilRegNo?}` | `Staff` | LAB-11 |

`results[]` item: `{testCode, paramCode, valueNumeric?, valueText?, unit}`. **The server computes `flag` and copies the range**; the client's flag is ignored.

## Rules

- Reading orders and creating walk-ins require an active `lab_test` grant.
- After the grant expires, the lab keeps **author access** to samples it collected under that grant: draft, submit, sign, amend, print. It can't list other orders or history.
- `sign` requires role `pathologist` with a council registration number on file; sets `signed_by_user_id`, `reported_at=now`.
- On sign: insert `lab_results` rows, link the document, set the order `reported` (if not walk-in), emit `lab.report_published`, notify patient and ordering doctor (with `critical=true` if any LL/HH).
- Amend: only `final` reports; creates a new report with `supersedes_id`; notifies both.
- Uploads: PDF ≤ 10 MB for lab reports.

## Audit events

`card.scanned_provider`, `grant.requested|created`, `lab.orders_read`, `lab.walk_in_created`, `lab.sample_collected`, `lab.draft_saved` (not audited per autosave: only first save), `lab.submitted`, `lab.report_published`, `lab.report_amended`, `lab.report_printed`.

## Tables touched

`lab_orders`, `lab_order_items`, `lab_reports`, `lab_results`, `documents`, `access_requests`, `access_grants`, `audit_logs`, `notifications`, plus V2 tables `lab_samples(id, sample_no, order_id, sample_type, collected_at, collected_by)` and `lab_tests(…catalogue…)`.
