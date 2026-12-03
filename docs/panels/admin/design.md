# Platform Admin - design.md

| | |
|---|---|
| Users | HealthCard verification team (1–3 people) |
| Device | Desktop 1280 px+, two monitors common |
| Theme | `--accent: #334155` slate; sidebar dark slate `#1E293B`; dense, calm, high information density |
| Layout | Left sidebar · top bar · content; review screens use a 2-pane split |

## Navigation (sidebar)

Dashboard · Applications (badge) · Doctor verification (badge) · Card print queue (badge) · Directory ▸ Patients / Organisations / Doctors / Users · Break-glass review (badge) · Anomalies · Audit log · Settings (demo reset)

## Screens

### S1 Dashboard
Row of 4 KPI tiles (Pending applications · Doctors to verify · Cards to print · Break-glass to review), each clickable. Below: "Applications by type" small bar chart, "Recent decisions" list (last 10, with reviewer).

### S2 Applications list
Table: Ref no · Type (icon + label) · Name / Org · Mobile (masked) · Submitted (age, e.g. "2 d", amber if > 3 d) · Status badge · Reviewer. Filters bar above: Type chips, Status select, date range, search.

### S3 Review (2-pane)
```
┌ APP-2026-000123 · Patient · Submitted 2 d ago      [Request info] [Reject] [Approve] ┐
├──────────────── Data (left, 45%) ─────────────┬──── Documents (right, 55%) ─────────┤
│ Personal  ✓  Name: Ananya Rao                 │ [Photo] [ID proof] [Address proof]    │
│              DOB: 14/03/2001                  │ ┌──────────────────────────────────┐ │
│ Address   ✓  …                                │ │  document viewer (zoom, rotate)  │ │
│ Emergency ✓  …                                │ └──────────────────────────────────┘ │
│ ─ Checklist ─────────────────────────────     │                                       │
│ [x] Photo is a clear face                     │                                       │
│ [x] Name matches ID proof                      │                                       │
│ [ ] Aadhaar image is masked                   │                                       │
│ Duplicate check: ✓ no match                   │                                       │
└───────────────────────────────────────────────┴───────────────────────────────────────┘
```
Approve stays disabled until every checklist item is ticked. Each field row has a flag icon used for "Request info".

### S4 Approve result (dialog)
Generated ID shown large (`5821 47390 16286`), card front preview, [Open print queue] [Next application].

### S5 Doctor verification
Same 2-pane layout; header shows the sponsoring hospital; checklist: registration number format · certificate matches name · degree present · register check done (checkbox + optional note).

### S6 Print queue
Table with checkbox selection; bulk actions **Download print file**, **Mark printed**, **Mark dispatched** (asks courier + AWB). Row click → drawer with front/back preview and history.

### S7 Directory
Tabs per entity; patient rows show identity fields and card status only. Row actions menu: View · Suspend · Block card · Replace card.

### S8 Audit log
Dense table, monospace action names, filters on top, CSV export. Row expands to show `meta`.

### S9 Break-glass review
Cards: doctor + hospital, patient (Health ID, name), reason text (quoted), time, scopes, records viewed count; buttons **Justified** / **Escalate**.
