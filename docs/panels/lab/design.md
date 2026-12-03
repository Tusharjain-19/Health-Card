# Laboratory — design.md

| | |
|---|---|
| Users | Lab technicians (high volume, data entry), pathologists (review), lab admin |
| Device | Desktop at reception and bench; barcode label printer |
| Theme | `--accent: #7E22CE` purple; sidebar `#3B0764` |
| Layout | Sidebar · **worklist** as the main screen; result entry is a spreadsheet-like grid optimised for Tab/Enter |

## Navigation
Dashboard · Check in (scan) · Worklist · Awaiting sign-off (pathologist badge) · Reports · Test catalogue (admin) · Staff (admin)

## Screens

### S1 Worklist
Tabs: **To collect** · **Results pending** · **Awaiting sign-off** · **Published today**. Rows: sample ID (mono), patient (name, age/sex, Health ID last 5), tests, priority (Urgent = amber chip), source (doctor + hospital or "Walk-in"), time since collection. Row → result entry.

### S2 Check-in
`ScanBox` → PatientHeader → identity confirm → **Request consent** → after grant: two cards side by side, **Open orders (2)** (selectable list) and **New walk-in test**.

### S3 Result entry
```
┌ PatientHeader … ┐  Sample S-260312-0007 · Blood (EDTA) · Collected 10:12 · Urgent
├ Test: Complete Blood Count ──────────────────────────────────────────────┤
│ Parameter        Value     Unit     Ref range        Flag               │
│ Haemoglobin      [10.9 ]   g/dL     12.0 – 15.5 (F)   L  Low             │
│ WBC              [ 7.8 ]   10³/µL   4.0 – 11.0        —                  │
│ Platelets        [ 250 ]   10³/µL   150 – 410         —                  │
├ Test: CRP ────────────────────────────────────────────────────────────────┤
│ CRP              [ 18  ]   mg/L     < 5               H  High            │
├───────────────────────────────────────────────────────────────────────────┤
│ Remarks [                    ]   Attach PDF [drop]     [Save draft] [Submit for sign-off] │
└───────────────────────────────────────────────────────────────────────────┘
```
Flags show coloured letter + word; critical (LL/HH) rows get a coral left border.

### S4 Sign-off (pathologist)
Split view: structured results left, PDF right; critical values listed at top; **Sign & publish** (requires password re-entry in V2).

### S5 Report print
A4: lab header (name, address, registration no., NABL no. if any), patient block, sample block, result tables per test, remarks, pathologist signature block, report no., page x/y, "Results relate only to the sample tested".
