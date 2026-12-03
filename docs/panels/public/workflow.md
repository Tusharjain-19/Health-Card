# Public site — workflow.md

> Code: **PUB**. Actors: visitor, applicant (person or organisation), anyone scanning a card.

## 1. Requirements

| ID | Requirement | Pri |
|---|---|---|
| PUB-01 | Landing page: what HealthCard is, how the card works, who it's for (patients, hospitals, labs, pharmacies, insurers), disclaimer "Academic project, demo data". | P0 |
| PUB-02 | "How access works" section: public view vs owner vs provider-with-OTP (same 3 rules as the card back). | P1 |
| PUB-03 | Apply chooser: Patient · Hospital · Laboratory · Pharmacy · Insurer. (Doctors are added by hospitals; this page says so.) | P0 |
| PUB-04 | Start/resume an application with mobile + OTP (creates a `user` with no role yet). Drafts autosave. | P0 |
| PUB-05 | Patient application wizard: personal details → address → emergency contact → photo + ID proof + address proof → public-profile choices → review. | P0 |
| PUB-06 | Organisation application wizard: org details → registration (type-specific fields) → signatory → documents (type-specific list, `00-vision.md` §6) → review. | P0 |
| PUB-07 | Upload: PDF/JPG/PNG, ≤ 5 MB, preview, replace, required-doc checklist ticks as files are added. | P0 |
| PUB-08 | Submit → reference number `APP-2026-000123` shown + SMS (PhoneSimulator). | P0 |
| PUB-09 | Status tracker: enter ref no + mobile → OTP → timeline (Submitted → Under review → Needs info / Approved / Rejected) with reviewer notes. | P0 |
| PUB-10 | When status = `needs_info`: applicant edits the flagged fields/documents and resubmits. | P0 |
| PUB-11 | Public scan page `/c/:token`: shows the card holder's public profile (photo, name, age, sex, blood group, emergency contact if allowed, allergies if allowed) + "Are you a healthcare provider? Log in" button. | P0 |
| PUB-12 | Inactive card page (blocked/replaced/unknown token, identical response) + "Found a card?" form (location note, optional contact). | P1 |
| PUB-13 | Login page for all roles: mobile/email + password, or mobile + OTP (patients). V1 adds "Demo: log in as…" list. After login → role/context picker if more than one. | P0 |

## 2. Workflows

### W1 Patient applies (PUB-04 → PUB-08)
1. Visitor clicks **Apply → Patient**.
2. Enters mobile → OTP (PhoneSimulator) → verified. If an application exists for this mobile, offer **Resume** or **Track**.
3. Step 1 Personal: full name (as on ID), DOB (or "I only know my age/year" → estimated), sex, blood group (or "Don't know").
4. Step 2 Address: line1, line2, city, district, state (dropdown), PIN (6 digits; first digit 1–9).
5. Step 3 Emergency contact: name, relation, mobile (must differ from applicant's).
6. Step 4 Documents: photo (face, plain background), ID proof type + file (+ last 4 digits if Aadhaar; warning "upload masked Aadhaar only"), address proof.
7. Step 5 Public profile: toggles "Show emergency contact on public scan" (default on) and "Show allergies" (default off).
8. Review: every field shown with Edit links; consent checkbox (privacy notice); **Submit**.
9. Result: ref no + "What happens next" (review within X days, you'll get an SMS).

### W2 Organisation applies (PUB-06)
Same frame; step 2 fields depend on type:

| Type | Registration fields | Required documents |
|---|---|---|
| Hospital | Act (CEA / KPME / other state), registration no., valid till, beds, specialities | Registration certificate, PAN, signatory ID, authorisation letter, address proof |
| Lab | Act + reg no., pathologist name + council reg no., NABL no. (optional) | Registration certificate, pathologist registration, PAN |
| Pharmacy | Drug licence nos. (Form 20, Form 21), valid till, pharmacist name + State Pharmacy Council reg no., GSTIN | Drug licence(s), pharmacist certificate, GST certificate, PAN |
| Insurer | Type (insurer / TPA), IRDAI reg no., CIN | IRDAI certificate / TPA licence, CIN/PAN document, signatory ID + letter |

### W3 Track and respond (PUB-09, PUB-10)
Ref no + mobile → OTP → status timeline. If `needs_info`: reviewer note shown at top, flagged fields highlighted, **Update & resubmit** → status back to `submitted`.

### W4 Public scan (PUB-11, PUB-12)
1. Anyone scans the card QR → browser opens `/c/:token`.
2. Service resolves the token:
   - active → public profile view (audit `card.scanned_public`, no actor)
   - blocked / replaced / unknown → "This card is not active" (same layout and timing for all three)
3. If the viewer is logged in **as the card owner** → redirect to Patient panel `/patient/card`.
4. If logged in as a provider → "Open in provider panel" button → `/doctor/scan?token=…` (or their panel's scan route).

## 3. State machine: application

```
draft ──submit──► submitted ──open──► under_review ──┬─approve──► approved
                      ▲                              ├─reject───► rejected
                      └──────resubmit── needs_info ◄─┘ (request info)
```

## 4. Edge cases

| Case | Behaviour |
|---|---|
| Mobile already belongs to an active patient | "You already have a HealthCard card" → login link; family members can't reuse the same mobile in V1 |
| Same person applies twice (same name + DOB + mobile) | Block a second open application; show the existing ref no |
| Org already registered with the same registration number | Admin sees a duplicate warning (not blocked at submit) |
| File too big / wrong type | Inline error, file not accepted |
| Applicant closes the browser mid-wizard | Draft autosaved per step; resume after OTP |
| Estimated DOB | Stored with `dob_estimated=true`; card shows `~/~/1968` |
| Unknown token format (not 22 base62 chars) | Same "not active" page |
