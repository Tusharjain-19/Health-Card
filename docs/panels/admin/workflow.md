# Platform Admin - workflow.md

> Code: **ADM**. Actor: `platform_admin` (HealthCard team). Manages trust: who gets an ID, who gets a login. **Cannot read clinical records.**

## 1. Requirements

| ID | Requirement | Pri |
|---|---|---|
| ADM-01 | Dashboard: pending applications by type, doctors awaiting verification, cards in print queue, break-glass events to review, totals (patients, orgs by type, doctors). | P0 |
| ADM-02 | Applications list: filter by type, status, submitted date; search by ref no, name, mobile; sort oldest first by default (FIFO). | P0 |
| ADM-03 | Review screen: application data on the left, documents viewer on the right, type-specific verification checklist; claim ("I'm reviewing") sets `under_review`. | P0 |
| ADM-04 | Decisions: **Request info** (flag fields/documents + note) · **Reject** (reason from list + note). Both notify the applicant. | P0 |
| ADM-05 | **Approve patient**: duplicate check (same mobile; fuzzy name + same DOB) → create `patients` with new Health ID → create/link `users` → issue `health_cards(active, print_status=queued)` → notify. | P0 |
| ADM-06 | **Approve organisation**: create `organizations(active)` with Org ID → create org admin user from signatory mobile with `org_admin` role → notify with login instructions. | P0 |
| ADM-07 | **Doctor verification** (direct public application or hospital-sponsored): check council registration (manual lookup link to the national/state register), degree, ID → approve → assign 10-digit Doctor ID, activate `doctor` role (and affiliation if hospital-sponsored); or reject with reason → notify applicant / hospital. | P0 |
| ADM-08 | Card print queue: list `print_status=queued`; preview front/back; download print file (PNG pair / PDF CR80); mark printed → dispatched (courier + AWB) → delivered. | P0 |
| ADM-09 | Card actions on any patient: block (reason) and issue replacement (new serial + token, same Health ID). | P0 |
| ADM-10 | Directory: patients (identity fields only), organisations, doctors, users; suspend / reactivate org, doctor, user (reason required). Suspending an org ends all its active grants. | P0 |
| ADM-11 | Audit explorer: filter by patient (Health ID), actor, org, action, date range; export CSV. | P0 |
| ADM-12 | Break-glass review queue: each event with doctor, org, reason, time, what was viewed → mark **Justified** / **Escalate** (suspends doctor pending review). | P1 |
| ADM-13 | Anomaly list: users with > N patient reads in 24 h without an encounter; many OTP failures; many public scans of one card. | P1 |
| ADM-14 | V1 only: **Reset demo data** to seed; show the current data mode. | P0 |

## 2. Workflows

### W1 Review an application (ADM-02 → ADM-06)
1. Admin opens **Applications**, filter `submitted`, oldest first.
2. Opens one → status becomes `under_review`, reviewer recorded (another admin sees "Being reviewed by …").
3. Works the checklist. Each item = data field ↔ document match:

| Type | Checklist |
|---|---|
| Patient | Photo is a clear face · Name matches ID proof · DOB matches ID proof · Aadhaar image is masked (if Aadhaar) · Address proof matches address |
| Hospital | Certificate is a clinical-establishment registration · Name and address match · Valid till is in the future · Signatory authorisation present |
| Lab | Registration valid · Pathologist registration number present and matches name |
| Pharmacy | Form 20 and 21 licences valid · Pharmacist certificate present · GSTIN format valid |
| Insurer | IRDAI certificate / TPA licence valid · CIN matches name |

4. Decide:
   - All ticked → **Approve** (confirm dialog shows what will be created: "Health ID will be generated · card will be queued for print").
   - Something missing → **Request info**, flag items, write note → `needs_info`.
   - Fraudulent/ineligible → **Reject** with reason.
5. On approve (patient), the system shows the generated Health ID and a card preview, plus a [Go to print queue] link.

### W2 Verify a doctor (ADM-07)
1. Queue shows doctors `pending` with the sponsoring hospital.
2. Review: name, council, registration number + year, qualifications, uploaded certificate, degree, ID.
3. "Open register" link opens the official register search in a new tab (manual check in V1/V2).
4. Approve → Doctor ID (`^[1-5]\d{9}$`, Verhoeff, weak-pattern rejection) → affiliation active → hospital notified.
5. If the doctor already exists (same council + registration number) as active at another hospital: **don't create a second doctor**; add an affiliation instead, keeping the same Doctor ID.

### W3 Card lifecycle (ADM-08, ADM-09)
`queued → printed → dispatched → delivered`. Block at any time → `blocked`; replacement creates a new card `active, queued` and marks the old one `replaced`.

## 3. Edge cases

| Case | Behaviour |
|---|---|
| Duplicate patient found at approval | Show side-by-side comparison; options: "Different person, approve" (reason required) or "Duplicate, reject and point to existing" |
| Two admins open the same application | The second sees read-only "Being reviewed by X since 10:41"; can take over with a reason |
| ID generator collision / weak pattern | Regenerate silently; after 10 tries → error + alert (practically never) |
| Org suspended | All staff logins blocked; active grants revoked; existing records stay attributed |
| Doctor suspended | Login blocked at all hospitals; records stay; grants ended |
| Admin tries to open a patient's clinical data | Not available in UI; API returns `FORBIDDEN` |
