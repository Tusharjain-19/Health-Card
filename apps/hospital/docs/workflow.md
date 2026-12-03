# Hospital - workflow.md

> Code: **HSP**. Actors: `org_admin` (hospital administrator), `front_desk` (reception/registration), `nurse` (ward). Doctors use the **Doctor** panel, not this one.

## 1. Requirements

| ID | Requirement | Pri |
|---|---|---|
| HSP-01 | Login for hospital staff; menu filtered by role (admin / front desk / nurse); idle lock after 15 min. | P0 |
| HSP-02 | Dashboard: today's OPD visits by doctor, waiting count, admitted patients, beds occupied/free, doctors pending verification. | P0 |
| HSP-03 | Doctors list: Active (with Doctor ID), Pending verification, Rejected (with reason); OPD days, department. | P0 |
| HSP-04 | **Add or affiliate doctor**: enter existing 10-digit Doctor ID to request affiliation, or submit full details (name, mobile, email, council, registration no. + year, qualifications, specialization, department, OPD days + documents) → creates `doctor` application → Admin queue. Status visible here. | P0 |
| HSP-05 | Staff management (org_admin): add front desk / nurse users, deactivate, reset access. | P0 |
| HSP-06 | **OPD registration** (front desk): scan card or enter Health ID → identity confirm → consent OTP (purpose consultation, requested on behalf of the selected doctor) → create OPD encounter → assign department + doctor → token number. | P0 |
| HSP-07 | OPD queue board: per doctor, columns Waiting · In consultation · Done; front desk can reorder or reassign. | P0 |
| HSP-08 | **Admit patient**: from OPD or direct (emergency) → ward, bed, admitting doctor, reason → admission grant (until discharge + 24 h). | P0 |
| HSP-09 | Ward view (nurse): bed map / list, patient vitals entry, ward round notes, bed transfer. | P1 |
| HSP-10 | **Discharge**: discharge summary (diagnosis, treatment given, condition at discharge, medicines on discharge, follow-up) + optional PDF → closes admission and encounter. | P0 |
| HSP-11 | Upload hospital documents to a patient's record (X-ray/CT reports, procedure notes, bills not included) with an active grant including `documents`. | P0 |
| HSP-12 | Patient view (read) within grant: same summary/timeline components as the Doctor panel, without clinical write actions. | P0 |
| HSP-13 | Hospital profile and departments (org_admin): name, address, contact, departments list, ward/bed setup. | P1 |
| HSP-14 | Hospital access log (org_admin): every patient record access by this hospital's staff and doctors. | P1 |

## 2. Workflows

### W1 Add a doctor (HSP-04) → Admin ADM-07
1. Admin user → Doctors → **Add doctor**.
2. Step 1 Details; Step 2 Registration (council select: NMC or a state council; registration no.; year); Step 3 Documents; Review → Submit.
3. Doctor appears as **Pending verification** (amber). The doctor can't log in yet.
4. Admin approves → Doctor ID shown in the list, doctor gets login SMS → status **Active**.
5. Rejected → reason shown; admin can fix and resubmit.
6. If the doctor is already active elsewhere (same registration), the request becomes an **affiliation** request; approval is quicker (no re-verification of documents).

### W2 OPD registration (HSP-06, HSP-07)
1. Front desk → **New visit** → `ScanBox` (camera) or Health ID entry.
2. Identity shown (photo, name, age/sex) → "Is this the patient in front of you?" → **Confirm**.
3. Choose department + doctor → **Request consent** → OTP to patient (purpose consultation, grantee = selected doctor + this hospital).
4. OTP entered or patient approves in app → OPD encounter `open`, token `D-014` → patient goes to the doctor's queue.
5. If the patient declines consent → the visit can still be registered as **identity only** (doctor will request access at the desk); a flag is shown.

### W3 Admission → discharge (HSP-08 → HSP-10)
1. From the doctor's OPD (doctor clicks "Admit") or front desk "Direct admission".
2. Select ward + free bed, admitting doctor, reason → OTP (purpose admission).
3. Admission grant covers all hospital staff of this org for the stay.
4. Nurses add vitals/round notes (HSP-09).
5. Doctor or authorised staff completes the **discharge summary** → admission `discharged`, encounter `closed`, bed freed, grant ends at discharge + 24 h.

## 3. State machines

**Encounter (OPD):** `open (waiting) → in_consultation → closed`
**Admission:** `admitted → (transferred)* → discharged`
**Doctor (as seen by hospital):** `pending → active | rejected → (resubmit) pending`; `active → suspended` (by Admin)

## 4. Edge cases

| Case | Behaviour |
|---|---|
| Patient has no HealthCard card | Front desk shows "Patient not registered", option to give them the apply link (QR on screen) |
| Card scanned is blocked | "Card not active"; front desk may search by Health ID (patient says it) → identity confirm |
| Patient phone unavailable for OTP | Registration as identity-only; doctor may use break-glass only if it is an emergency |
| Wrong patient registered | Front desk cancels the open encounter (reason) before any clinical entry; after clinical entry → amend as `entered_in_error` by doctor |
| Bed already occupied (race) | Save fails with `CONFLICT`, bed list refreshes |
| Doctor suspended mid-day | Their queue shows a warning; front desk reassigns patients |
| Staff deactivated | Next request → `UNAUTHENTICATED`; open screens lock |
