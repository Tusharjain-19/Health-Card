# Insurance - design.md

| | |
|---|---|
| Users | Claims officers verifying hospitalisation claims; insurer admin |
| Device | Desktop 1280 px+ |
| Theme | `--accent: #B45309` amber; sidebar `#3F3A35` brown-grey |
| Layout | Sidebar · claims list · **case view** split into claim facts (left) and shared records (right) with a checklist footer. Everything read-only except the checklist and notes. |

## Navigation
Dashboard · Claims · New claim · Staff (admin)

## Screens

### S1 Dashboard
Status tiles (Received · Awaiting patient · Verifying · Verified · Discrepancy), "Shares expiring soon" list, "Awaiting patient > 7 days" list.

### S2 New claim
Two-step form: **Find patient** (Health ID with 4-5-5 mask, name, DOB → "Matched" green chip with masked identity) → **Claim details** (policy no., claim no., hospital combobox, admission/discharge dates, claimed amount ₹) → **Request records** (shows the message the patient will receive).

### S3 Claims list
Table: claim no. (mono), patient (name + Health ID last 5), hospital, dates, amount, status badge, last update. Filters on top.

### S4 Case view
```
┌ CLM-2026-004512 · Ananya Rao · Nandi Care · 01–03 Dec 2026 · ₹48,500   [Verifying] ┐
├ Shared by patient on 04/12/2026 · expires in 29 days ────────────────────────────────┤
├──── Claim facts (35%) ─────────┬──── Shared records (65%) ──────────────────────────┤
│ Policy SHI-PL-778812           │ • Admission · Nandi Care · 01/12 → 03/12  [open]   │
│ Claimed: 01/12 – 03/12         │ • Discharge summary (PDF) · Dr. Farhan     [open]   │
│ Hospital: Nandi Care ✓ verified│ • Prescription RX-…45 · 03/12             [open]   │
│ Amount ₹48,500                  │ • CBC + CRP report · Pulse Diagnostics    [open]   │
├────────────────────────────────┴─────────────────────────────────────────────────────┤
│ Checklist: [x] Identity  [x] Hospital  [x] Dates  [ ] Diagnosis consistent  [ ] Docs  │
│ Notes [                                   ]        [Mark discrepancy] [Mark verified]│
└───────────────────────────────────────────────────────────────────────────────────────┘
```
Records open in a read-only drawer with Provenance; a watermark "Shared for CLM-2026-004512 · Suraksha · <officer> · <date>" over document previews.

### S5 Not shared / expired
Case view replaces the records pane with an empty state: "Records not shared yet" or "Sharing ended on …" + [Request again].
