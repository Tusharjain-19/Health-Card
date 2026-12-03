# Public site - frontend.md

## Routes

| Path | Page | Guard | Req |
|---|---|---|---|
| `/` | `LandingPage` | none | PUB-01, 02 |
| `/apply` | `ApplyChooserPage` | none | PUB-03 |
| `/apply/patient` | `ApplyWizardPage` | applicant OTP session | PUB-04, 05, 07, 08 |
| `/apply/doctor` | `ApplyWizardPage` | applicant OTP session | PUB-03, 04, 07, 08 |
| `/apply/org/:type` (`hospital|lab|pharmacy|insurer`) | `ApplyWizardPage` | applicant OTP session | PUB-04, 06, 07, 08 |
| `/apply/submitted/:refNo` | `SubmittedPage` | none | PUB-08 |
| `/track` | `TrackPage` | none (OTP inside) | PUB-09, 10 |
| `/c/:token` | `PublicScanPage` | none | PUB-11, 12 |
| `/found` | `FoundCardPage` | none | PUB-12 |
| `/login` | `LoginPage` | redirect if logged in | PUB-13 |
| `/select-context` | `ContextPickerPage` | logged in | PUB-13 |

## Folder

```
panels/public/
├── routes.tsx
├── layout/PublicLayout.tsx          # top nav + footer
├── pages/ (one file per page above)
├── wizard/
│   ├── WizardShell.tsx              # stepper, autosave, back/next
│   ├── steps/patient/{Personal,Address,Emergency,Documents,PublicProfile,Review}.tsx
│   └── steps/org/{OrgDetails,Registration,Signatory,Documents,Review}.tsx
├── components/{ApplyOptionCard,DocChecklist,StatusTimeline,PublicProfileCard}.tsx
└── hooks/{useApplicationDraft,useTrackApplication,usePublicScan}.ts
```

## Data calls

| Hook | Calls |
|---|---|
| `useApplicantOtp` | `api.auth.requestOtp(mobile)`, `api.auth.verifyOtp(mobile, code)` |
| `useApplicationDraft(type)` | `api.applications.getMyDraft(type)`, `api.applications.saveDraft(id, payload)` (debounced 800 ms) |
| `useUploadDocument` | `api.documents.upload({ownerType:'application', ownerId, kind, file})` |
| `useSubmitApplication` | `api.applications.submit(id)` |
| `useTrackApplication` | `api.applications.track(refNo)` after OTP |
| `usePublicScan(token)` | `api.cards.resolvePublic(token)` |
| login | `api.auth.login`, `api.auth.loginOtp`, `api.auth.contexts`, `api.auth.selectContext` |

## Validation (Zod, `packages/shared/src/schemas/application.ts`)

- `mobile`: `/^[6-9]\d{9}$/`
- `pincode`: `/^[1-9]\d{5}$/`
- `fullName`: 2–120 chars, letters, spaces, `.`, `'`, `-`
- `dob`: not in the future, age ≤ 120; or `{estimated: true, year}`
- `emergencyContact.mobile` ≠ applicant mobile
- `idProof.last4` required if `type === 'aadhaar'`: 4 digits
- Org registration: discriminated union on `type` (fields per W2 table in `workflow.md`)
- Documents: per-type required `kind` list; `mime ∈ {application/pdf, image/jpeg, image/png}`, `size ≤ 5 MB`

## State

- Wizard step state in the URL (`?step=3`), so Back works and refresh keeps the place.
- Applicant OTP session in the Zustand `session` store with `role: 'applicant'`.

## Tests

| Type | Test |
|---|---|
| Unit | Zod schemas (valid/invalid mobile, PIN, DOB estimated) |
| Component | Wizard blocks Next when a required field is missing; DocChecklist ticks on upload |
| Component | PublicScanPage renders identical layout for blocked vs unknown token |
| e2e | Golden path steps 1–2 (patient + hospital apply) |
