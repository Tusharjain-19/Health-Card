# Pharmacy — workflow.md

> Code: **PHR**. Actors: `pharmacist`, `org_admin` of a pharmacy. Sees **only active prescriptions** (+ identity and allergies). Never sees diagnoses, notes, lab reports or documents.

## 1. Requirements

| ID | Requirement | Pri |
|---|---|---|
| PHR-01 | Login for pharmacy staff (registered pharmacist on file for dispensing). | P0 |
| PHR-02 | Home = scan screen; small stats: dispensed today, partial dispenses open. | P0 |
| PHR-03 | Scan card / Health ID → identity confirm → consent (purpose `dispensing`, scopes identity + prescriptions_active, 30 min) → OTP / app approval. | P0 |
| PHR-04 | Active prescriptions list: Rx no., date, valid until, doctor (name, Doctor ID, registration no.), hospital, items with prescribed / already dispensed / remaining quantity; patient allergies shown at top. | P0 |
| PHR-05 | **Dispense**: per item choose quantity (full or partial), mark "not available", optional substitution (same generic, different brand/manufacturer) with note; batch no. + expiry (P1); confirm → dispensation saved; Rx status `partially_dispensed` or `dispensed`. | P0 |
| PHR-06 | Look up a prescription by Rx no. (from the paper copy) → still needs the patient's consent before items are shown. | P1 |
| PHR-07 | Alerts: Rx expired (blocked), already fully dispensed (blocked), amended after a previous dispense (warning), drugs flagged as Schedule H / H1 / X in the formulary (reminder to make a register entry). | P1 |
| PHR-08 | Dispensing history (this pharmacy) + printable dispense slip (no prices in V1). | P0 |
| PHR-09 | Staff management (org admin). | P1 |
| PHR-10 | Hard boundary: no route, button or endpoint for diagnoses, notes, labs, documents or timeline. | P0 |

## 2. Workflow: dispense (golden path step 8)

1. Patient hands over the card → pharmacist **Scan**.
2. Identity panel (photo, name, age/sex, Health ID, **allergies**) → confirm.
3. **Request consent** → OTP read out by the patient / approved in the app.
4. List: `RX-2026-000045 · 03/12/2026 · Dr. Farhan Siddiqui (31742 90581) · Nandi Care · valid till 02/01/2027`
   - Paracetamol 650 mg tab · 1-0-1 · after food · 3 days · qty 6 · remaining 6
   - Cetirizine 10 mg tab · 0-0-1 · 5 days · qty 5 · remaining 5
5. Pharmacist sets quantities (default = remaining), marks substitutions if any → **Dispense** → confirm dialog with a summary.
6. Rx → `dispensed`; the patient app shows "Dispensed at Gulmohar Pharmacy, 03/12/2026 14:05"; the doctor sees the status.
7. Optional: print the dispense slip.

## 3. State machine: prescription (pharmacy view)

```
active ──partial dispense──► partially_dispensed ──rest dispensed──► dispensed
  │                                   │
  └──────────── valid_until passes ───┴──► expired      (amend by doctor → new version active; old amended)
```

## 4. Edge cases

| Case | Behaviour |
|---|---|
| Patient has no active prescriptions | Empty state "No active prescriptions" (the pharmacy can't see past ones) |
| Two pharmacies dispense parts of one Rx | Allowed; remaining quantity is computed across all dispensations |
| Rx amended after partial dispense | New version shown with a banner "Amended by doctor on … : review changes"; remaining = new qty − already dispensed of the same generic |
| Over-dispensing (qty > remaining) | Blocked |
| Substitution to a different generic | Not allowed (only brand/manufacturer substitution of the same generic + strength) |
| Consent expires mid-dispense | Dispense call fails `GRANT_EXPIRED`; nothing saved; request again |
| Allergy conflict noticed by the pharmacist | Pharmacist can **flag to doctor** (note sent as a notification to the prescribing doctor); dispense still the pharmacist's decision |
