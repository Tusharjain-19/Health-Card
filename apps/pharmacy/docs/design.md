# Pharmacy - design.md

| | |
|---|---|
| Users | Pharmacists at a busy counter; one job: dispense the right medicine fast |
| Device | **Tablet or phone at the counter** (rear camera for scanning); also works on desktop |
| Theme | `--accent: #15803D` green; no sidebar (top bar only) |
| Layout | Single linear flow, one screen per step: **Scan → Confirm → Consent → Prescriptions → Dispense → Done**. Big buttons, large text. |

## Screens

### S1 Scan (home)
Full-width camera box with a frame overlay, **Enter Health ID** button under it, small stats row at the bottom (Dispensed today · Partial open). Top bar: pharmacy name, pharmacist, menu (History, Staff, Log out).

### S2 Confirm + consent
PatientHeader (large, with allergies chip) → "Is this the patient / their attendant?" → **Request consent** → 6-box OTP input with resend timer; the in-app approval also completes this step automatically.

### S3 Prescriptions
```
┌ Ananya Rao · 24 F · 5821 47390 16286 · ALLERGY: Penicillin ─ consent 28 min ┐
│ ┌ RX-2026-000045 · 03 Dec 2026 · valid till 02 Jan 2027 ─────────────────┐ │
│ │ Dr. Farhan Siddiqui · 31742 90581 · Nandi Care Hospital               │ │
│ │ Paracetamol 650 mg tab   1-0-1 · after food · 3 d   qty 6  left 6  [6▾]│ │
│ │ Cetirizine 10 mg tab     0-0-1 · 5 d                 qty 5  left 5  [5▾]│ │
│ │                                  [Substitute…] [Not available]          │ │
│ │                                              [ Dispense selected ]      │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│ (more active prescriptions as cards)                                         │
└──────────────────────────────────────────────────────────────────────────────┘
```
Quantity steppers are 44 px tall; "left" turns amber when partially dispensed.

### S4 Dispense confirm
Dialog: list of items + qty + substitutions; **Confirm dispense**.

### S5 Done
Green check, summary, [Print slip] [Next patient] (returns to Scan and clears patient data from memory).

### S6 History
Simple table: time, patient (name + last 5 of Health ID), Rx no., items count, pharmacist.

## Privacy UI rule
No "View record", no timeline, no reports. After **Next patient** or 2 min of inactivity on Done, patient data is cleared from the screen.
