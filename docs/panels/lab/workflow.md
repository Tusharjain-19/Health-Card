# Laboratory — workflow.md

> Code: **LAB**. Actors: `lab_tech` (sample + result entry), `pathologist` (verifies and signs), `org_admin` (lab settings, staff). Works for **independent labs** and for doctor-ordered tests.

## 1. Requirements

| ID | Requirement | Pri |
|---|---|---|
| LAB-01 | Login for lab staff; menu by role. | P0 |
| LAB-02 | Dashboard: patients checked in today, samples pending results, reports awaiting sign-off, reports published today. | P0 |
| LAB-03 | **Check-in**: scan card / Health ID → identity confirm → consent (purpose `lab_test`, scopes identity + lab, 24 h) → OTP / app approval. | P0 |
| LAB-04 | After consent: show the patient's **open lab orders** (from any doctor) to pick from, or create a **walk-in** test list (self-referred, with optional referring doctor name). | P0 |
| LAB-05 | Sample collection: tests → sample type (blood, urine, …) → collected at (date/time) → sample ID (barcode label printable) → order status `sample_collected`. | P0 |
| LAB-06 | **Result entry**: structured grid per test (parameters with unit and reference range auto-filled from the catalogue by age/sex); flags computed automatically (L/H/LL/HH); free-text remarks; attach the report PDF (optional if structured, required for imaging-type tests). | P0 |
| LAB-07 | **Pathologist sign-off**: review → sign → report `final` → published to the patient timeline and the ordering doctor (notification), order `reported`. | P0 |
| LAB-08 | Amend a final report with a reason → new version; patient and doctor notified; old version kept visible as "Amended". | P0 |
| LAB-09 | Test catalogue (org admin): tests/panels, parameters, units, reference ranges by sex and age band, sample type, turnaround time. Seeded with common tests. | P1 |
| LAB-10 | Reports list: this lab's reports with filters (date, status, test); open/print own reports any time (author access). | P0 |
| LAB-11 | Staff management (org admin): add lab tech / pathologist (pathologist needs council registration no.). | P1 |
| LAB-12 | Printable report: lab name, address, registration, patient details + Health ID, sample/collected/reported times, results table with flags, pathologist name + registration + signature line, report no. | P0 |

## 2. Workflows

### W1 Doctor-ordered test (golden path step 7)
1. Patient arrives with card → lab tech **Check in** → scan → confirm identity → OTP.
2. Consent granted → "Open orders": `LO-2026-000031 · CBC, CRP · Dr. Farhan Siddiqui · Nandi Care · Urgent`.
3. Select the order → **Collect sample** → sample type blood (EDTA), time now → print label `S-260312-0007`.
4. Later (within the 24 h grant or via author access for its own order work): **Enter results** → CBC grid: Hb 10.9 g/dL (ref 12.0–15.5, F) → auto flag **L**; WBC …; CRP 18 mg/L (ref < 5) → **H**.
5. Attach PDF (machine printout) → **Submit for sign-off**.
6. Pathologist opens **Awaiting sign-off** → reviews → **Sign & publish**.
7. Patient timeline + Lab tab show the report; Dr. Farhan gets "New result for Ananya Rao (CBC, CRP) — 2 abnormal".

### W2 Walk-in test
Same check-in → **New walk-in** → choose tests from the catalogue → optional referring doctor (free text) → continue from step 3.

## 3. State machines

**Lab order (from doctor):** `ordered → sample_collected → in_progress → reported` (or `cancelled`)
**Lab report:** `draft → awaiting_signoff → final → (amended → final v2)`

(DB `lab_reports.status`: `draft | awaiting_signoff | final | amended`.)

## 4. Edge cases

| Case | Behaviour |
|---|---|
| Grant expires before results are entered | Results entry still allowed for samples **this lab collected under a grant** (author access to its own work); reading other history is not |
| Unit differs from the catalogue (mmol/L vs mg/dL) | Allowed with explicit unit; flags only computed when unit matches the range unit; otherwise "no flag" |
| No reference range for this age | Value saved without a flag, note "no range" |
| Critical value (LL/HH) | Pathologist sign-off screen highlights it; on publish, the doctor notification is marked **Critical** |
| Wrong patient | Before sign-off: discard draft. After: amend as `entered_in_error` and re-issue under the right patient |
| Same test ordered twice | Both orders listed; tech can mark one "duplicate, cancelled" with reason |
| Order from a doctor at another hospital | Allowed: orders belong to the patient, not the hospital |
