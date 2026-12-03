# nabz — designcard.md

> Physical and digital Health card spec. Source files: `card/card-front.svg`, `card/card-back.svg`, `card/logo-mark.svg`. Previews: `card/*.png`.
> Template version: **v1**. Every issued card records the template version it was printed with.

---

## 1. Brand

| Item | Value |
|---|---|
| Name | **nabz** (always lowercase in the wordmark) |
| Meaning | "Pulse" (Urdu/Hindi नब्ज़). Short, Indian, not government-sounding |
| Tagline | One card. Every hospital. |
| Mark | Rounded square (radius 12/44) with a pulse line. Teal square with white line on light backgrounds; white square with teal line on teal. |
| Signature motif | Coral pulse line: a flat line with one heartbeat spike. Used on both card faces and as the UI divider. |
| Name alternatives (if trademark/domain is taken) | Pulse Card · CareKey · Sehatly |

Before public use, check trademark (ipindia.gov.in) and domain availability. `nabz.health` is a placeholder.

## 2. Colour tokens

| Token | Hex | Use |
|---|---|---|
| `ink` | `#0B2E33` | Text, Health ID band, QR modules |
| `teal` | `#0F766E` | Brand, labels, back header |
| `teal-light` | `#D5ECE8` | Photo placeholder, soft fills |
| `coral` | `#E4572E` | Pulse line, blood-group pill, alerts. **Only** for emphasis. |
| `paper` | `#FBFAF7` | Card background |
| `muted` | `#5B6B6E` | Field labels, fine print |
| `line` | `#E3E0D8` | Borders, dividers |

Contrast: ink on paper ≈ 14:1, white on ink ≈ 14:1, white on coral ≈ 3.6:1 (acceptable only for large bold text like the blood group). Don't put small text on coral.

## 3. Typography

- Font: **Inter** (free, Google Fonts). Fallback `'Segoe UI', Roboto, Arial, sans-serif`.
- Labels: 13 units, weight 600, letter-spacing 1.6, UPPERCASE, `muted`.
- Values: 24 units, weight 600, `ink`. Name: 30 units, weight 700.
- Health ID: 46 units, weight 700, letter-spacing 3, white on ink. Use `font-variant-numeric: tabular-nums` in the UI.
- Indic names: support Noto Sans Devanagari / Kannada as fallback (V2: print the name in English plus the native script if the patient provides it).

## 4. Physical spec

| Property | Value |
|---|---|
| Size | **CR80**: 85.6 × 54 mm (same as a bank card) |
| SVG canvas | `viewBox 0 0 856 540`, so **1 unit = 0.1 mm** |
| Corner radius | 3.18 mm (ISO); the SVG uses 34 units ≈ 3.4 mm |
| Safe zone | 4 mm (40 units) from every edge; nothing important outside it |
| Bleed | Add 3 mm on each side for print vendors |
| Print | PVC, 300 dpi minimum, convert to CMYK at the vendor; matte laminate (reduces QR glare) |

## 5. Front layout (units)

```
┌───────────────────────────────────────────────────────────────┐
│ [logo] nabz                                     HEALTH CARD    │  y 34–80
│ ───────────────────────── /\/ ──────────────────────────────  │  pulse y≈104
│ ┌───────┐  NAME                                  ┌─────────┐   │
│ │ PHOTO │  Ananya Rao                            │   QR    │   │  QR 198×198 @ x618,y122
│ │150×186│  DATE OF BIRTH   SEX                   │         │   │
│ │       │  14/03/2001      F                     └─────────┘   │
│ └───────┘  BLOOD GROUP [ B+ ]               Scan for emergency │
│███████████████████████████████████████████████████████████████│  ink band y 378–540
│ HEALTH ID                                                      │
│ 5821 47390 16286                                  ───/\/───    │
│ Serial NB-000001 · Issued 03/12/2026                           │
└───────────────────────────────────────────────────────────────┘
```

### Front fields

| Field | Rule |
|---|---|
| Photo | 150×186 (≈ 15×18.6 mm), passport style, plain background. Placeholder silhouette if missing. |
| Name | As on the ID document. Max ~22 characters at 30 units; above that, drop to 24 units; above 30 characters, use initials for middle names. Never truncate the surname. |
| Date of birth | `DD/MM/YYYY`. If only the year is known: `~/~/1968`. |
| Sex | `M` / `F` / `O` |
| Blood group | One of `A+ A− B+ B− AB+ AB− O+ O−`, or `—` if unknown (don't print a guess). Coral pill. |
| QR | See §7 |
| Health ID | 14 digits, grouped `4-5-5` |
| Serial / issued | Card serial + issue date. Changes on replacement; the Health ID never does. |

## 6. Back layout

- Teal header: logo + "Your records open only with your OTP."
- **"If this card is scanned"**: three rules (anyone / provider / holder). These teach the access model to whoever holds the card.
- Emergency contact (name + **masked** number on print; full number shows on the public scan page if the patient allows).
- "Found this card?" URL.
- Signature strip, serial + template version, "Not a government ID. Not linked to Aadhaar.", support email.
- Ink footer with the pulse line.

## 7. QR spec

| Property | Value |
|---|---|
| Content | `https://nabz.health/c/<token>`: **URL + opaque token only** |
| Token | 128-bit random, base62 (22 chars). Never the Health ID, never personal data. |
| Error correction | **M** (15%). Survives scratches without making the code too dense. |
| Size | ≥ 16.6 mm printed (166 units); white quiet zone ≥ 4 modules (white tile around it) |
| Colour | `ink` on white. Never invert, never coral. |
| Behaviour | Server resolves the token and returns the public view, owner view or provider flow according to the access matrix in `00-vision.md` §4 |
| Blocked / replaced card | Token is revoked → page shows "This card is not active" with no personal data |

**Why not put data in the QR:** a printed code can't be changed or revoked. A token can be cut off in one click.

## 8. Card states

| State | Physical card | Digital card (patient app) |
|---|---|---|
| Pending (applied) | Not printed | Grey card, "Under verification" ribbon, no QR |
| Active | Printed | Full colour, live QR |
| Blocked (lost/stolen) | QR resolves to "not active" | Card greyed out, red **BLOCKED** ribbon, QR hidden, "Request replacement" button |
| Replaced | Old card dead | Shows the new serial; history lists the old one |

## 9. Digital card (in app)

- Same SVG at 100% width, max 420 px; tap to flip front/back (CSS 3D flip, 400 ms).
- "Show QR" opens a full-screen QR at maximum brightness for scanning at a counter.
- Download: PNG (2×) and PDF (CR80 page size). V1: client-side export; V2: server-generated PDF.

## 10. Forbidden on the card

- National emblem, Ashoka Chakra, tricolour, "Government of India", MoHFW, NHA, Aadhaar or ABHA logos, any real hospital's name or logo
- Diagnoses, medicines, allergies or other medical details (allergies belong on the public scan page, which the patient controls, not on plastic)
- Full mobile number, full Aadhaar number, address

## 11. React implementation (V1)

```tsx
type HealthCardProps = {
  side: "front" | "back";
  state: "pending" | "active" | "blocked";
  holder: { name: string; dob: string; sex: "M" | "F" | "O"; bloodGroup?: BloodGroup; photoUrl?: string };
  healthId: string;        // 14 raw digits; component formats as 4-5-5
  serial: string;          // NB-000001
  issuedOn: string;        // DD/MM/YYYY
  qrUrl?: string;          // hidden unless state === "active"
  emergencyContact?: { name: string; maskedPhone: string };
};
```

- Build the card as an inline SVG component (port `card-front.svg` / `card-back.svg`). The fields become props, and the QR is generated with the `qrcode` npm package.
- One component is used everywhere: Patient (digital card), Platform Admin (issue/preview/print), Hospital (identity confirmation after scan).
- Print page: `@page { size: 85.6mm 54mm; margin: 0 }`, front and back on separate pages.

## 12. Files

| File | Purpose |
|---|---|
| `card/card-front.svg` | Front, editable vector, sample data |
| `card/card-back.svg` | Back, editable vector, sample data |
| `card/card-front.png`, `card/card-back.png` | 2× previews (1712×1080) |
| `card/logo-mark.svg` | App icon / favicon source |

Sample data is fictional: "Ananya Rao", Health ID `5821 47390 16286` (valid Verhoeff check digit), sample token URL.
