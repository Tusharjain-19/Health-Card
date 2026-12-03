# Hospital — design.md

| | |
|---|---|
| Users | Hospital administrator, front-desk staff (fast, repetitive registration), nurses |
| Device | Desktop 1280 px at the front desk with a webcam or USB QR scanner; tablet on wards |
| Theme | `--accent: #1D4ED8` blue; sidebar `#1E3A8A` |
| Layout | Left sidebar · top bar (hospital name, user, role) · content. Front-desk screens optimised for keyboard (Enter = next) |

## Navigation (by role)

| Item | org_admin | front_desk | nurse |
|---|---|---|---|
| Dashboard | ✓ | ✓ | ✓ |
| New visit (scan) | ✓ | ✓ | |
| OPD queue | ✓ | ✓ | |
| Admissions / Wards | ✓ | ✓ | ✓ |
| Patients (recent, within grant) | ✓ | ✓ | ✓ |
| Doctors | ✓ | view | |
| Staff | ✓ | | |
| Hospital settings | ✓ | | |
| Access log | ✓ | | |

## Screens

### S1 Dashboard
Tiles: OPD today · Waiting now · Admitted · Beds free. Table "Today by doctor" (doctor, department, waiting, done). Card "Doctors pending verification (2)".

### S2 New visit (front desk)
```
┌ New visit ─────────────────────────────────────────────────────────┐
│ [ Scan card | Enter Health ID ]                                    │
│ ┌──────── camera ────────┐   Health ID: [____ _____ _____]  [Find] │
│ └────────────────────────┘                                          │
├────────────────────────────────────────────────────────────────────┤
│ PatientHeader: [photo] Ananya Rao · 24 F · B+ · 5821 47390 16286    │
│ [x] I have confirmed this is the patient in front of me             │
│ Department [General Medicine v]  Doctor [Dr. Farhan Siddiqui v]     │
│                                  [Request consent (OTP)]            │
└────────────────────────────────────────────────────────────────────┘
```
After OTP: success panel with token number **D-014** in large mono type + [Print slip] [New visit].

### S3 OPD queue
Kanban per doctor (doctor selector tabs on top): Waiting / In consultation / Done. Card = token, name, age/sex, wait time (amber > 30 min).

### S4 Doctors
Tabs Active · Pending · Rejected; table with Doctor ID column (mono), status badges; **Add doctor** primary button → full-page wizard (3 steps + review) like the public org wizard.

### S5 Admissions / wards
Ward selector; bed grid (cards: bed no., patient name or "Free", days admitted); click → admission drawer: patient header, ConsentBar (admission grant), tabs Vitals · Rounds · Documents · Discharge.

### S6 Discharge summary
Form with sections (Diagnosis, Treatment given, Procedures, Condition at discharge, Discharge medicines (RxTable editor), Follow-up date, Advice), [Upload PDF], **Complete discharge** (ConfirmDialog).

### S7 Patient view
Read-only patient workspace (PatientHeader + ConsentBar + tabs Summary · Timeline · Documents), plus [Upload document] when the grant has `documents`.
