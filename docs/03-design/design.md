# HealthCard - design.md (shared design system)

> One system, eight themes. Panels look different, so staff know at a glance which panel they're in, but they behave the same.
> Card-specific rules live in `designcard.md`.

---

## 1. Principles

1. **Clinical calm & editorial craft.** Warm alabaster surfaces (`#F7F5F0`), crisp hairline borders (`#DFDBD0`), and deep mineral typography (`#111C1A`) - designed to feel like a flagship human-crafted product, never a generic template. Colour carries meaning (status, alert, panel identity), not decoration.
2. **Identity first.** Any screen showing patient data shows *who* it is (photo, name, age/sex, Health ID) at the top. Wrong-patient errors are the worst failure in healthcare software.
3. **Consent is visible.** When a provider is looking at a record, a bar shows the access scope and the time remaining.
4. **Provenance on every record.** Every clinical item shows the source (hospital/lab), author and date.
5. **Fast, frictionless workflows.** 1-click primary actions, keyboard-first navigation for desktop staff (doctors, lab techs, admins), and thumb-friendly bottom actions on mobile (patients, pharmacists).
6. **No emojis, no stock photos of real people, no government marks.**

---

## 2. Tokens

Defined as CSS variables in `styles/tokens.css`; Tailwind reads them.

### 2.1 Neutrals and brand (all panels)

A bespoke, warm editorial palette - explicitly avoiding default Tailwind/AI-template greys and neon primaries.

| Token | Value | Use |
|---|---|---|
| `--ink` | `#111C1A` | Primary text, dark obsidian-pine surfaces |
| `--text-muted` | `#52605D` | Secondary text, metadata, labels |
| `--paper` | `#F7F5F0` | Warm alabaster app background |
| `--surface` | `#FFFFFF` | Elevated cards, tables, panels |
| `--surface-subtle` | `#EFECE4` | Warm linen recessed containers, table headers |
| `--line` | `#DFDBD0` | Hairline warm-stone borders, dividers |
| `--brand` | `#0C594B` | Deep Sovereign Teal (HealthCard primary brand) |
| `--brand-gold` | `#A67C37` | Muted Brushed Brass (subtle premium accents) |
| `--coral` | `#C8432B` | Vermilion - **Emergency / blood group / break-glass only** |

### 2.2 Status colours

| Token | Value | Meaning |
|---|---|---|
| `--success` | `#166534` | Approved, active, dispensed, normal result |
| `--warning` | `#9A5B13` | Pending, expiring soon, borderline result |
| `--danger` | `#B91C1C` | Rejected, blocked, critical result, revoked |
| `--info` | `#1E4E79` | Neutral info, "new" |

Every status is shown as **colour + text + icon**, never colour alone.

### 2.3 Panel themes

Each panel sets `--accent`, `--accent-soft` and `--sidebar` using muted, high-contrast editorial tones:

| Panel | `--accent` | `--accent-soft` | Sidebar | Layout pattern | Primary device |
|---|---|---|---|---|---|
| Public | `#0C594B` sovereign teal | `#E3F0ED` | none (top nav) | Editorial landing + wizard | Phone + desktop |
| Admin | `#262B31` graphite ink | `#E6E8EB` | `#181C20` | Sidebar + dense tables + review drawer | Desktop |
| Patient | `#0C594B` sovereign teal | `#E3F0ED` | none (bottom tab bar) | Mobile app, cards | **Phone** |
| Hospital | `#1B4965` prussian navy | `#E1ECF2` | `#123247` | Sidebar + queue board | Desktop |
| Doctor | `#2B3A67` midnight cobalt | `#E4E8F4` | `#1C2645` (collapsed icon rail) | Scan-first; patient workspace split view | Desktop / tablet |
| Lab | `#5E3A5C` deep plum | `#EFE6EE` | `#3E253D` | Worklist + result-entry grid | Desktop |
| Pharmacy | `#1F5E3B` apothecary forest | `#E2F0E8` | none (top bar) | Single flow: scan → Rx → dispense | **Tablet / phone** |
| Insurance | `#8C5319` burnished ochre | `#F6EBDD` | `#2F2923` | Claim list + read-only case view | Desktop |

The top bar always shows: HealthCard logo · **panel name chip in accent colour** · current org · user · role/context switcher.

### 2.4 Typography

Purposefully paired **non-AI clinical typography** designed for high legibility, zero character ambiguity (`0`/`O`, `1`/`l`/`I`), and a refined brand feel:

- **Display / Headings:** `'Plus Jakarta Sans'`, system fallback - geometric warmth and authority for headings and brand wordmarks.
- **UI / Clinical Body:** `'IBM Plex Sans'`, `'Noto Sans'` (for regional scripts later) - engineered for dense medical forms, tables, and high-trust readability.
- **Monospace / IDs & Lab Values:** `'IBM Plex Mono'` (`tabular-nums`) - crisp alignment for Health IDs (`4-5-5`), Doctor IDs (`5-5`), card serials, and lab measurements.

| Style | Font | Size / line-height | Weight | Use |
|---|---|---|---|---|
| Display | Plus Jakarta Sans | 32/40 | 700 | Public hero only |
| H1 | Plus Jakarta Sans | 24/32 | 700 | Page title |
| H2 | Plus Jakarta Sans | 20/28 | 600 | Section title |
| H3 | IBM Plex Sans | 16/24 | 600 | Card title |
| Body | IBM Plex Sans | 15/24 (16 on mobile) | 400 | Default |
| Small | IBM Plex Sans | 13/20 | 500 | Meta, provenance, table secondary |
| Label | IBM Plex Sans | 12/16, uppercase, +0.08em | 600 | Field labels |
| Mono-numbers | IBM Plex Mono `tabular-nums` | 14/20 | 500–600 | IDs, lab values, dosage |

### 2.5 Spacing, radius, elevation

- Spacing scale (px): 4, 8, 12, 16, 24, 32, 48, 64.
- Radius: 8 (inputs, buttons), 12 (cards), 16 (dialogs, digital card), 999 (pills).
- Elevation: `shadow-sm` for cards; `shadow-lg` only for dialogs and drawers. No heavy shadows on tables.
- **Glassmorphism (floating & sticky surfaces):**
  - `--glass-bg`: `rgba(255, 255, 255, 0.78)` with `backdrop-filter: blur(14px) saturate(140%)` and `1px solid rgba(223, 219, 208, 0.75)` hairline border.
  - `--glass-dark`: `rgba(17, 28, 26, 0.82)` with `backdrop-filter: blur(16px)` for dark floating overlays/toolbars.
  - Used on top navigation, sticky `PatientHeader`, `ConsentBar`, drawers, modals, and `PhoneSimulator`. Dense clinical tables and form inputs stay solid `--surface` (`#FFFFFF`) for maximum readability.
- **Motion & 60/120fps responsiveness:**
  - Animate **only** GPU-composited properties (`transform`, `opacity`). Never animate `width`, `height`, `top`, `left`, or `box-shadow` in hot paths.
  - Standard curve: `180ms cubic-bezier(0.22, 1, 0.36, 1)` for drawers, tabs, and hover/press states; `120ms ease-out` for button tactile feedback (`active:scale-[0.98]`).
  - Respect `prefers-reduced-motion: reduce`.
- **Interactive integrity:** Every button, link, tab, and row action in the UI must be **clickable and functional** - zero dead/unwired buttons. Disabled states must show an explicit reason.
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

- Logo: `assets/card/logo-mark.svg` (favicon, app icon). Wordmark = "HealthCard" in Plus Jakarta Sans 800, `--ink`, letter-spacing `-0.02em`.
- Illustrations: simple line icons only (lucide). No photos of real people; patient photos in seed data are generated silhouettes or initials avatars.
