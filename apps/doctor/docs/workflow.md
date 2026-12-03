# Doctor - workflow.md

> Code: **DOC**. Actor: `doctor` with an **active** Doctor ID (verified by Admin), working in the context of one hospital affiliation at a time.

## 1. Requirements

| ID | Requirement | Pri |
|---|---|---|
| DOC-01 | Login; pick affiliation context ("Nandi Care Hospital · General Medicine"); Doctor ID shown in top bar. Pending/rejected doctors can't log in. | P0 |
| DOC-02 | Dashboard: today's queue count, next patient, new lab results for my orders, follow-ups due today, active grants. | P0 |
| DOC-03 | **Today's OPD queue** (from Hospital front desk): Call next → status `in_consultation` → opens the workspace. | P0 |
| DOC-04 | Scan card / enter Health ID (walk-in) → identity confirm → consent request (purpose consultation, default scopes, 60 min) → OTP / app approval. | P0 |
| DOC-05 | **Patient workspace**: PatientHeader (allergies prominent) + ConsentBar + tabs Summary · Timeline · Lab · Documents · Consultation. | P0 |
| DOC-06 | Record vitals (BP, pulse, temp, SpO₂, RR, weight, height, glucose) with range hints. | P0 |
| DOC-07 | **Consultation note**: chief complaint, history, examination, diagnoses (provisional/final; optional ICD-10 search), plan, follow-up date. | P0 |
| DOC-08 | **Prescription builder**: drug search (formulary of common Indian generics + free text), strength, form, dose pattern quick picks (`1-0-1`, `1-1-1`, `0-0-1`, `SOS`), timing, duration, auto quantity, instructions; **allergy conflict** and **duplicate active drug** warnings; preview + print/PDF. | P0 |
| DOC-09 | Lab order: pick tests or panels (CBC, LFT, KFT, Lipid, HbA1c, TSH, Urine R/M…), priority routine/urgent, notes. | P0 |
| DOC-10 | **Sign & save** the consultation (note + diagnoses + Rx + lab order + vitals in one transaction) → encounter `closed` → patient timeline, pharmacy, lab updated. | P0 |
| DOC-11 | Amend own record (new version + reason); mark `entered_in_error`. | P0 |
| DOC-12 | Admit from consultation (hands off to Hospital admission) and write the discharge summary for own admitted patients. | P1 |
| DOC-13 | **Emergency access (break-glass)**: reason ≥ 20 chars → 30-min identity + summary grant → patient notified → Admin review. | P0 |
| DOC-14 | **AI summary** (V3): read-only digest of history (conditions, meds, abnormal labs, last visits), every line linked to its source record; labelled "AI-generated, verify against sources"; no diagnosis or treatment suggestions. | P2 |
| DOC-15 | My profile (Doctor ID, registration, affiliations, OPD days) and "My recent patients" (within active grants only). | P1 |

## 2. Workflows

### W1 OPD consultation (golden path step 5)
1. Dashboard → **Call next** (token D-014, Ananya Rao). If the front desk already got consent → workspace opens. If the visit is identity-only → `OtpRequestDialog` opens first.
2. Workspace opens on **Summary**: allergies (red chip "Penicillin"), conditions, active medicines, last vitals, last 5 visits, abnormal labs.
3. **Consultation** tab:
   1. Vitals (optional).
   2. Chief complaint + history + examination (free text with quick templates).
   3. Diagnosis: type to search ICD-10 or free text; mark provisional/final.
   4. Prescription: add items; warnings appear inline (e.g. "Amoxicillin: patient allergic to Penicillin (reported by Nandi Care, 2025)" → must tick "Override, reason" to keep).
   5. Lab orders: tick tests.
   6. Follow-up date.
4. **Preview** → **Sign & save** → success toast with Rx no. → [Print prescription] → [Next patient].
5. Patient app updates immediately; the pharmacy can now see the active prescription; the lab can see the order.

### W2 Walk-in / scan (DOC-04)
Scan → identity confirm checkbox → Request consent → OTP → workspace. A new OPD encounter is created automatically at the doctor's current hospital.

### W3 Grant expiring
ConsentBar amber at 5 min → [Extend] sends a new request (patient approves in app or new OTP). At 0: workspace data hidden; the unsaved consultation is kept as a **local draft** for 10 min (shown "Draft saved, request access again to submit").

### W4 Break-glass (DOC-13)
Scan → patient can't consent → **Emergency access** → reason → confirm "This will be reviewed" → 30-min limited grant (identity + summary only; no writes except vitals and an emergency note) → coral banner on the workspace for the whole session.

## 3. Clinical safety checks

| Check | When | Action |
|---|---|---|
| Allergy match (drug or class name contains allergen, simple class map: penicillins, sulfa, NSAIDs) | Adding Rx item | Red warning; override needs a reason |
| Same generic already in an active prescription | Adding Rx item | Amber warning |
| Critical lab flag (LL/HH) in the last 30 days | Opening workspace | Banner on Summary |
| Identity not confirmed this session | Before Sign & save | Save blocked |
| Age < 12 | Prescription | Banner "Paediatric patient: check dose by weight"; weight field required |

These are simple rule-based checks, not clinical decision support. The UI states this.

## 4. Edge cases

| Case | Behaviour |
|---|---|
| Doctor affiliated to 2 hospitals | Context switch in the top bar; grants and queues are per hospital |
| Patient declines consent | Workspace not opened; doctor can treat on paper; encounter stays identity-only |
| Doctor suspended by Admin | Session ends at next call; draft kept locally but can't be submitted |
| Need to correct a signed prescription | Amend → new Rx version, old one `amended`; if already dispensed, the pharmacy sees an "Amended after dispensing" alert |
| Drug not in the formulary | Free-text entry allowed, marked "unlisted" |
