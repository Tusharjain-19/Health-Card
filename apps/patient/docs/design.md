# Patient - design.md

| | |
|---|---|
| Users | Card holders of every age and literacy level; many on budget Android phones |
| Device | **Phone first (360 px)**; desktop shows the same layout centred at max 480 px plus a side panel for details |
| Theme | `--accent: #0F766E` teal (brand) |
| Layout | Mobile app: top bar (name + bell) · content · **bottom tab bar**: Home · Records · Card · Access · Profile |
| Tone | Plain words. "Who can see my records", not "Access grants". Body 16 px. Large tap targets. |

## Screens

### S1 Home
```
┌──────────────────────────────┐
│ Hi Ananya          [bell] 2  │   (lucide Bell icon + count)
├──────────────────────────────┤
│ ┌ ACTION NEEDED ───────────┐ │   amber border
│ │ Dr. Farhan · Nandi Care │ │
│ │ wants to see your records│ │
│ │ 60 min · Consultation    │ │
│ │ [Change] [Reject][Approve]│ │
│ └──────────────────────────┘ │
│ [ digital card, front ]      │   tap → My card
│ Active medicines (3)      >  │
│ Recent                       │
│ • OPD visit · Nandi Care    │
│ • CBC report · Pulse Diag.   │
├──────────────────────────────┤
│ Home Records Card Access Me  │
└──────────────────────────────┘
```

### S2 Records (timeline)
Filter chips row (All · Visits · Medicines · Lab · Admissions · Documents), search icon. Items grouped by month; each `TimelineItem` shows type icon, title, org, date; "Amended" badge where relevant.

### S3 Record detail
Full-screen sheet: header with type + date + Provenance; sections collapse/expand; prescriptions render with `RxTable`; lab with `LabResultTable` (flags as coloured letter + word, e.g. **H High**); [View original PDF].

### S4 My card
Large card with flip; buttons: **Show QR** (full-screen white page with QR + Health ID, "Turn up brightness"), **Download**, **Report a problem**. Below: physical card tracker (4-step horizontal stepper) and card history.

### S5 Access
Tabs: **Requests** (pending) · **Active** (each with countdown + End access) · **History** (access log, grouped by day; break-glass items in coral with icon).

### S6 Approve sheet (from request)
Bottom sheet: who (photo/initials, name, Doctor ID, org with verified tick), purpose, scope checklist (identity locked on), duration segmented control (15 / 30 / 60), primary **Approve**, secondary **Reject**.

### S7 Profile
Sections: Personal (read-only, "Request correction" link) · Contact · Emergency contact · Public scan ("Show emergency contact" / "Show allergies" switches + preview of the public page) · My allergies (self-reported list) · Insurance shares · Notifications · Log out.

### S8 Insurance share
Claim header (insurer, claim no, hospital, dates) → checklist of matching visits/documents → expiry picker → **Share** (primary) / Not now.

## States
- Blocked card: card greyed with red **BLOCKED** ribbon, QR hidden, "Replacement on its way" tracker.
- Offline (PWA): top banner "Offline · showing saved card", QR still shown.
