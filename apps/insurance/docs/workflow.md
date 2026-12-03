# Insurance - workflow.md

> Code: **INS**. Actors: `claims_officer`, `org_admin` of an insurer/TPA. Purpose: **verify a claim** ("was this person treated at this hospital, on these dates, for this?"), not browse health histories. Sees only what the patient shares for a specific claim, until the share expires.

## 1. Requirements

| ID | Requirement | Pri |
|---|---|---|
| INS-01 | Login for insurer staff. | P0 |
| INS-02 | Dashboard: claims by status (received, awaiting patient, verifying, verified, discrepancy), shares expiring in 3 days. | P0 |
| INS-03 | **Register claim + request records**: patient Health ID + patient name + DOB (all three must match a patient, else a generic "not found"), policy no., claim no., hospital (pick from HealthCard orgs or free text), admission/treatment dates, claimed amount → status `awaiting_patient` → patient notified to share. | P0 |
| INS-04 | Claims list: filter by status, hospital, date; search by claim no. / policy no. | P0 |
| INS-05 | **Case view**: claim details + only the shared items (encounters, admission + discharge summary, prescriptions, lab reports, documents) with provenance; share expiry countdown. Read-only. | P0 |
| INS-06 | Verification checklist: identity matches policy holder · treated at the claimed hospital · dates match · diagnosis/treatment consistent with the claim · documents authentic (issued through HealthCard by a verified org) → outcome **Verified** or **Discrepancy** (with notes). | P0 |
| INS-07 | Request more items (sends a new share request to the patient with a note). | P1 |
| INS-08 | Close claim; the share ends automatically at expiry or close, whichever is first. | P0 |
| INS-09 | Verification summary PDF: claim details + checklist outcome + list of item references (titles, dates, sources). **No clinical content copied.** | P1 |
| INS-10 | Staff management (org admin). | P1 |
| INS-11 | Hard boundary: no card scanning, no patient search, no OTP grants, no timeline. | P0 |

## 2. Workflow (golden path step 9)

1. Hospital discharges Ananya (01–03 Dec, Nandi Care). The claim is filed with Suraksha Health Insurance outside HealthCard.
2. Claims officer → **New claim** → Health ID `5821 47390 16286` + "Ananya Rao" + 14/03/2001 → match → policy `SHI-PL-778812`, claim `CLM-2026-004512`, hospital Nandi Care, dates, amount → **Request records**.
3. Patient app: "Suraksha Health Insurance requests records for claim CLM-2026-004512" → matching items pre-selected (admission, discharge summary, prescriptions in that window, lab reports in that window) → patient shares, expiry 30 days.
4. Claim → `verifying`. Officer opens **Case view** → reviews items (each shows "Issued by Nandi Care Hospital · verified organisation").
5. Checklist → all OK → **Verified** (or **Discrepancy**: "Discharge date on claim 04/12, record shows 03/12").
6. **Close claim** → share ends.

## 3. State machine: claim

```
received ──request──► awaiting_patient ──patient shares──► verifying ──► verified ──► closed
                            │                                   └──► discrepancy ──► closed
                            └── patient declines / no response in 14 d ──► closed (no records)
```

## 4. Edge cases

| Case | Behaviour |
|---|---|
| Health ID + name + DOB don't match | Generic "No matching patient" (doesn't reveal which field is wrong); 5 failed lookups/hour per user → rate limit |
| Patient shares fewer items than needed | Officer requests more (INS-07) or marks discrepancy "insufficient records" |
| Patient revokes the share mid-review | Case view shows "Patient stopped sharing"; the checklist outcome already saved stays |
| Hospital not on HealthCard | Allowed as free text; checklist item "issued by verified org" can't be ticked |
| Amended record inside a share | Shows the latest version + amended badge (the share covers the record, including its versions) |
| Officer tries a URL for an unshared record | `FORBIDDEN` + audit `claim.unauthorised_read_attempt` |
