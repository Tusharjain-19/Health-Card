# Public site - design.md

| | |
|---|---|
| Users | Visitors, applicants (people and organisation staff), anyone who scans a card |
| Device | Phone first (most scans and patient applications happen on phones); desktop for org applications |
| Theme | `--accent: #0F766E` teal (brand), paper background |
| Layout | Top nav (logo · How it works · For organisations · Track application · **Log in** · **Apply**), footer with disclaimer |

## Screens

### S1 Landing (`/`)
```
[HealthCard]                       How it works  For orgs  Track  [Log in] [Apply]
──────────────────────────────────────────────────────────────────────────
 One card. Every hospital.                         ┌──────────────┐
 Your medical history, with you,                  │  card front   │
 opened only with your OTP.                       │  (tilted 6°)  │
 [Apply for your card]  [I'm a hospital/lab →]    └──────────────┘
──────────────────────────────────────────────────────────────────────────
 How it works:  1 Apply → 2 Get card → 3 Show at any hospital → 4 You approve
──────────────────────────────────────────────────────────────────────────
 Who sees what (3 columns: Anyone / Providers with your OTP / You)
──────────────────────────────────────────────────────────────────────────
 For organisations: Hospitals · Labs · Pharmacies · Insurers  [Apply as org]
──────────────────────────────────────────────────────────────────────────
 Footer: Academic project · Not a government service · Demo data only
```

### S2 Apply chooser (`/apply`)
Five large option cards (icon, title, one line, "Documents you'll need" expandable list). A note under them: "Doctors are registered by their hospital."

### S3 Wizard (`/apply/patient`, `/apply/org/:type`)
- Stepper at top (5–6 steps), current step title, **Back / Save & continue** sticky at bottom on mobile.
- Documents step: checklist on the left (desktop) or top (mobile); each item turns green with the file name when uploaded.
- Review step: summary cards per step with Edit links.

### S4 Submitted
Big check icon, **ref no in mono font with copy button**, "What happens next" list, [Track status].

### S5 Track (`/track`)
Form (ref no + mobile) → OTP → vertical status timeline. `needs_info` shows an amber banner with the reviewer note and [Update application].

### S6 Public scan (`/c/:token`)
```
┌──────────────── HealthCard · Emergency info ────────────────┐
│ [photo]  Ananya Rao                                    │
│          24 yrs · Female                               │
│          Blood group  [ B+ ]   (coral pill, large)     │
│ ─────────────────────────────────────────────────────  │
│ Allergies: Penicillin          (only if patient allows)│
│ Emergency contact: Ravi Rao (Father)  [Call]           │
│ ─────────────────────────────────────────────────────  │
│ Healthcare provider?  [Log in to request full access]  │
│ This page shows only what the card holder chose to share│
└────────────────────────────────────────────────────────┘
```
Mobile-first, a single column, large text (blood group 32 px). [Call] uses `tel:`.

### S7 Card not active
Grey icon, "This card is not active", "If you found this card, [report it]". No name, no hints.

### S8 Login (`/login`)
Split: left brand panel (desktop only), right form with tabs **Mobile OTP** / **Password**. V1: a "Demo accounts" accordion listing seed users by role with one-click login. After login, if the user has several contexts → context picker cards ("Dr. Farhan · Nandi Care Hospital", "Farhan · My health").
