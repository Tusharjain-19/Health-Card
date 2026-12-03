# Patient — workflow.md

> Code: **PAT**. Actor: `patient` (card holder). Sees everything about themselves; **cannot create, edit or delete clinical records** (prescriptions, reports, notes). Controls who else sees them.

## 1. Requirements

| ID | Requirement | Pri |
|---|---|---|
| PAT-01 | Login with mobile + OTP. If the user is also a doctor/staff, context picker ("My health" vs work). | P0 |
| PAT-02 | Home: digital card (front), **pending access requests at the top**, active prescriptions, latest 3 timeline items, unread notifications. | P0 |
| PAT-03 | My card: flip front/back, full-screen QR (max brightness hint), download PNG/PDF, card status, physical card tracking (queued → printed → dispatched (AWB) → delivered), card history. | P0 |
| PAT-04 | Timeline: all records newest first; filters (type: visits, prescriptions, lab reports, admissions, documents; organisation; date range); search by text. | P0 |
| PAT-05 | Record detail: encounter view (complaint, notes, diagnoses, prescription, lab orders), with provenance and "Amended" history. Read-only. | P0 |
| PAT-06 | Prescriptions: Active / Past tabs; each shows items (`1-0-1`, timing, duration), doctor, hospital, validity, dispense status ("Dispensed at Gulmohar Pharmacy, 03/12/2026"); downloadable PDF copy. | P0 |
| PAT-07 | Lab reports: list; result table with flags; original PDF; trend chart when the same test appears ≥ 2 times. | P0 (trend P1) |
| PAT-08 | Access requests: in-app approve/reject; can narrow scopes and shorten duration before approving; shows who (person, role, org, Doctor ID) and why. | P0 |
| PAT-09 | Active access: list of current grants with time left; **End access** (revoke) instantly. | P0 |
| PAT-10 | Report card lost / stolen / damaged → confirm → card blocked immediately → replacement created (same Health ID, new serial/QR) → tracking. | P0 |
| PAT-11 | Access log: every view and write by others (who, role, org, what, when), including public scans (count + time, no identity) and break-glass (highlighted). | P0 |
| PAT-12 | Insurance: see claim share requests; choose which visits/documents to share; set expiry (default 30 days); share; revoke share. | P0 |
| PAT-13 | Profile & privacy: mobile, email, address, emergency contact, public-scan toggles (emergency contact, allergies), self-reported allergies (labelled "reported by you"); name/DOB correction = request to Admin. | P0 (correction P1) |
| PAT-14 | Notifications centre: access requests, new records, card events, claim requests; mark read. | P0 |
| PAT-15 | Installable app (PWA): add to home screen; card + QR available offline (cached image, shows "last synced"). | P1 |

## 2. Workflows

### W1 Approve an access request (PAT-08)
1. Doctor requests access → patient gets SMS (OTP) **and** an in-app card on Home: "Dr. Farhan Siddiqui (Doctor ID 31742 90581), Nandi Care Hospital, wants to view your Summary, Visits, Prescriptions, Lab reports, Documents for 60 min. Purpose: Consultation."
2. Patient can tap **Change** → untick scopes (identity can't be unticked), choose 15/30/60 min.
3. **Approve** → grant created → doctor's screen unlocks (via sync).
   Or **Reject** → doctor sees "Patient declined".
4. Alternative: the patient reads the OTP aloud to the doctor (no smartphone needed: the SMS alone works).

### W2 End access (PAT-09)
Active access list → **End access** → confirm → grant revoked → provider's next action shows "Access ended".

### W3 Lost card (PAT-10)
My card → **Report a problem** → reason (Lost / Stolen / Damaged) → warning "Your old card will stop working immediately. Your Health ID and records stay the same." → confirm with OTP → old card `blocked`, new card `active, queued` → digital card shows the new QR at once.

### W4 Share with insurer (PAT-12)
Notification "Suraksha Health Insurance requests records for claim CLM-…, admission at Nandi Care 01–03 Dec" → open → list of matching encounters/documents pre-selected → patient adjusts → expiry → **Share** → insurer case view unlocks. Can **Stop sharing** later.

## 3. What the patient can and cannot change

| Can | Cannot |
|---|---|
| Contact details, address, emergency contact | Name, DOB, sex, blood group (request correction; blood group is set by a provider) |
| Public-scan toggles | Any prescription, note, diagnosis, lab result, admission, document added by a provider |
| Add self-reported allergies (labelled) | Delete access log entries |
| Approve/reject/revoke access, share/unshare claims | Hide a record from a provider who has a valid grant for that scope (V2: sensitive-record flag) |
| Block card, request replacement | — |

## 4. Edge cases

| Case | Behaviour |
|---|---|
| Request arrives while the patient has the app open | Live update; banner + vibration hint |
| Patient approves after the OTP expired | Request shows "Expired", provider must resend |
| Two requests at once from different orgs | Both listed; each approved separately |
| Card blocked while a grant is active | Grant continues (access is tied to the person, not the card); patient can end it separately |
| Patient has no records yet | Empty timeline with "Records appear here after your first visit" |
| Amended record | Shows the latest version + "Amended on … by …, reason …"; earlier version viewable |
| Break-glass used on the patient | Red notification + access log entry with the doctor's reason |
