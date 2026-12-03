# nabz — design.md (shared design system)

> One system, eight themes. Panels look different, so staff know at a glance which panel they're in, but they behave the same.
> Card-specific rules live in `designcard.md`.

---

## 1. Principles

1. **Clinical calm.** Mostly neutral surfaces; colour carries meaning (status, alert, panel identity), not decoration.
2. **Identity first.** Any screen showing patient data shows *who* it is (photo, name, age/sex, Health ID) at the top. Wrong-patient errors are the worst failure in healthcare software.
3. **Consent is visible.** When a provider is looking at a record, a bar shows the access scope and the time remaining.
4. **Provenance on every record.** Every clinical item shows the source (hospital/lab), author and date.
5. **No emojis, no stock photos of real people, no government marks.**

---

## 2. Tokens

Defined as CSS variables in `styles/tokens.css`; Tailwind reads them.

### 2.1 Neutrals and brand (all panels)

| Token | Value | Use |
|---|---|---|
| `--ink` | `#0B2E33` | Primary text, dark surfaces |
| `--text-muted` | `#5B6B6E` | Secondary text, labels |
| `--paper` | `#FBFAF7` | App background |
| `--surface` | `#FFFFFF` | Cards, tables, panels |
| `--line` | `#E3E0D8` | Borders, dividers |
| `--brand` | `#0F766E` | nabz logo, public site |
| `--coral` | `#E4572E` | **Emergency / blood group / break-glass only** |

### 2.2 Status colours

| Token | Value | Meaning |
|---|---|---|
| `--success` | `#15803D` | Approved, active, dispensed, normal result |
| `--warning` | `#B45309` | Pending, expiring soon, borderline result |
| `--danger` | `#DC2626` | Rejected, blocked, critical result, revoked |
| `--info` | `#2563EB` | Neutral info, "new" |

Every status is shown as **colour + text + icon**, never colour alone.

### 2.3 Panel themes

Each panel sets `--accent`, `--accent-soft` and `--sidebar`:

| Panel | `--accent` | `--accent-soft` | Sidebar | Layout pattern | Primary device |
|---|---|---|---|---|---|
| Public | `#0F766E` teal | `#D5ECE8` | none (top nav) | Marketing + wizard | Phone + desktop |
| Admin | `#334155` slate | `#E2E8F0` | dark slate | Sidebar + dense tables + review drawer | Desktop |
| Patient | `#0F766E` teal | `#D5ECE8` | none (bottom tab bar) | Mobile app, cards | **Phone** |
| Hospital | `#1D4ED8` blue | `#DBEAFE` | dark blue | Sidebar + queue board | Desktop |
| Doctor | `#4338CA` indigo | `#E0E7FF` | collapsed icon rail | Scan-first; patient workspace split view | Desktop / tablet |
| Lab | `#7E22CE` purple | `#F3E8FF` | dark purple | Worklist + result-entry grid | Desktop |
| Pharmacy | `#15803D` green | `#DCFCE7` | none (top bar) | Single flow: scan → Rx → dispense | **Tablet / phone** |
| Insurance | `#B45309` amber | `#FEF3C7` | dark brown-grey `#3F3A35` | Claim list + read-only case view | Desktop |

The top bar always shows: nabz logo · **panel name chip in accent colour** · current org · user · role/context switcher.

### 2.4 Typography

| Style | Size / line-height | Weight | Use |
|---|---|---|---|
| Display | 32/40 | 700 | Public hero only |
| H1 | 24/32 | 700 | Page title |
| H2 | 20/28 | 600 | Section title |
| H3 | 16/24 | 600 | Card title |
| Body | 15/24 (16 on mobile) | 400 | Default |
| Small | 13/20 | 500 | Meta, provenance, table secondary |
| Label | 12/16, uppercase, +0.08em | 600 | Field labels |
| Mono-numbers | Inter `tabular-nums` | 600 | IDs, lab values, dosage |

Font: **Inter**; fallback `Noto Sans` (covers Devanagari/Kannada later).

### 2.5 Spacing, radius, elevation

- Spacing scale (px): 4, 8, 12, 16, 24, 32, 48, 64.
- Radius: 8 (inputs, buttons), 12 (cards), 16 (dialogs, digital card), 999 (pills).
- Elevation: `shadow-sm` for cards; `shadow-lg` only for dialogs and drawers. No heavy shadows on tables.
- Grid: desktop 12 columns, 24 px gutter, content max 1280 px; mobile 4 columns, 16 px margins.

---

## 3. Shared components

`components/ui` = generic (shadcn). `components/health` = domain widgets used by several panels.

### 3.1 Generic
Button (primary / secondary / ghost / danger; sizes sm, md, lg) · Input · Select · Combobox · DatePicker · Textarea · Checkbox · Radio · Switch · Tabs · Dialog · Drawer · Toast · Tooltip · Badge · Table (sortable, paginated, sticky header) · EmptyState · Skeleton · FileDrop (drag + click, shows type/size limits) · Stepper (wizard) · ConfirmDialog (types the action word for destructive actions).

### 3.2 Health widgets

| Component | Used by | Description |
|---|---|---|
| `PatientHeader` | All provider panels | Photo, name, age/sex, blood-group pill, Health ID, allergies chip (red if any). Sticky. |
| `ConsentBar` | Hospital, Doctor, Lab, Pharmacy | "Access granted by Ananya · Scopes: Summary, Prescriptions · 22 min left" + Extend / End buttons. Turns warning at 5 min, blocks the screen at 0. |
| `HealthCard` | Patient, Admin, Hospital | Card renderer (`designcard.md` §11) |
| `ScanBox` | All provider panels | Camera QR scan + "Enter Health ID" tab with 4-5-5 mask, check-digit validation and "looks like a mobile number" warning |
| `OtpRequestDialog` | All provider panels | Shows the scopes being requested, sends OTP, 6-box OTP input, resend timer |
| `TimelineItem` | Patient, Doctor, Hospital | Icon by type, title, source org, author, date, "Amended" badge |
| `Provenance` | Everywhere a record appears | "Nandi Care Hospital · Dr. Farhan Siddiqui · 03/12/2026 10:42" |
| `RxTable` | Doctor, Patient, Pharmacy | Drug, strength, dose pattern `1-0-1`, timing, duration, qty, status |
| `LabResultTable` | Lab, Doctor, Patient | Test, value, unit, reference range, flag (H/L/Critical with colour + letter) |
| `DocumentViewer` | All | PDF/image viewer in a drawer with download |
| `StatusBadge` | All | Maps any status enum to colour + icon + label |
| `AuditList` | Patient, Admin | Who, role, org, action, when |
| `PhoneSimulator` | V1 only, global | Floating "Ananya's phone" drawer showing received OTP/SMS/notifications. Clearly labelled **DEMO**. |

---

## 4. Patterns

- **Forms:** one column on mobile, two columns on desktop for short fields. Errors shown under the field, in text. Primary action at bottom right (desktop) or full-width sticky bottom (mobile).
- **Tables:** search + filters above, 20 rows per page, row click opens a drawer (not a new page) for quick review.
- **Destructive actions** (block card, reject application, revoke access): ConfirmDialog with a reason field. The reason is saved to the audit log.
- **Empty states:** one sentence on what will appear here + the primary action.
- **Loading:** skeletons matching the final layout; no full-page spinners.
- **Errors:** inline banner with what happened and what to do. Never show stack traces.
- **Dates:** `03 Dec 2026` in lists, `03/12/2026 10:42` in detail views, relative ("2 h ago") only in notifications.
- **Numbers:** Health ID always grouped `4-5-5`; Doctor ID `5-5`; phone `+91 98XXX XX210` masked unless the viewer is the owner.

---

## 5. Accessibility checklist

- Every input has a visible label (placeholder is not a label).
- Focus ring visible (2 px `--accent`, 2 px offset).
- Touch targets ≥ 44 × 44 px.
- Colour contrast ≥ 4.5:1 for text; status always has text/icon too.
- Dialogs trap focus and close on Esc.
- Tables have proper `<th scope>` headers; icons have `aria-label`.

---

## 6. Assets

- Logo: `card/logo-mark.svg` (favicon, app icon). Wordmark = "nabz" in Inter 800, `--ink`, letter-spacing −1.
- Illustrations: simple line icons only (lucide). No photos of real people; patient photos in seed data are generated silhouettes or initials avatars.
