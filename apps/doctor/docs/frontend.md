# Doctor - frontend.md

## Routes (under `/doctor`, guard: role `doctor`, active affiliation in context)

| Path | Page | Req |
|---|---|---|
| `/doctor` | `DoctorHome` | DOC-02, 03 |
| `/doctor/queue` | `DoctorQueuePage` | DOC-03 |
| `/doctor/scan` | `DoctorScanPage` (accepts `?token=`) | DOC-04, 13 |
| `/doctor/patients/:patientId` | `PatientWorkspace` (tabs via `?tab=`) | DOC-05…DOC-11 |
| `/doctor/patients/:patientId/rx/:rxId/print` | `RxPrintPage` | DOC-08 |
| `/doctor/patients` | `MyRecentPatientsPage` | DOC-15 |
| `/doctor/profile` | `DoctorProfilePage` | DOC-15 |

## Folder

```
panels/doctor/
├── routes.tsx, layout/DoctorLayout.tsx (icon rail + top bar with Doctor ID)
├── pages/…
├── workspace/
│   ├── WorkspaceShell.tsx            # header + consent bar + split panes
│   ├── context/{SummaryTab,TimelineTab,LabTab,DocsTab,AiSummaryPanel}.tsx
│   └── consult/
│       ├── ConsultForm.tsx           # react-hook-form, one form for the whole consult
│       ├── VitalsFields.tsx, DiagnosisPicker.tsx (ICD-10 local JSON subset)
│       ├── RxBuilder.tsx, RxRow.tsx, dosePattern.ts (qty calc)
│       ├── LabOrderPicker.tsx (panels from formulary/lab-tests.json)
│       └── safety/{allergyCheck.ts, duplicateCheck.ts, rules.ts}
├── emergency/BreakGlassDialog.tsx
├── data/{formulary.json, lab-tests.json, icd10-common.json}   # static, fictional-safe reference lists
└── hooks/{useDoctorQueue,useWorkspace,useConsultDraft,useSafetyChecks}.ts
```

## Key logic

- **`ConsultForm`** holds vitals, note, diagnoses, rx items, lab tests and follow-up in one RHF form validated by `ConsultationSchema`; submit = one `api.encounters.signConsultation()` call (atomic).
- **Draft:** `useConsultDraft` saves form state to `sessionStorage` keyed by `doctorId:patientId` every 5 s, **through the mock service's draft API**, not directly. Cleared on submit or after 10 min past grant expiry.
- **`dosePattern.ts`:** `qty = sum(pattern) × days` for tab/cap; `SOS` → qty required manually; syrups → ml per dose × doses.
- **`allergyCheck.ts`:** normalises drug + allergen names; class map `{penicillin: [amoxicillin, ampicillin, …], sulfa: […], nsaid: [ibuprofen, diclofenac, aspirin, …]}`.
- **Consent guard:** `useWorkspace` reads the grant; if missing → shows `OtpRequestDialog`; when `GRANT_EXPIRED` arrives → hides context panes, keeps form.
- **Keyboard:** `react-hotkeys-hook` for `/`, `Ctrl+Enter`, `N`.

## Data calls

| Hook | Calls |
|---|---|
| `useDoctorQueue` | `api.encounters.myQueue(date)`, `.callNext()`, `.setStatus(id, 'in_consultation')` |
| scan/consent | `api.cards.resolveForProvider`, `api.patients.findByHealthId`, `api.access.requestOtp`, `.verifyOtp`, `.breakGlass({patientId, reason})` |
| `useWorkspace(patientId)` | `api.patients.summary`, `.timeline`, `api.labs.reportsForPatient`, `api.documents.listForPatient`, `api.access.myGrantFor(patientId)` |
| consult | `api.encounters.signConsultation(payload)`, `api.encounters.amend(type, id, {patch, reason})` |
| rx print | `api.prescriptions.get(rxId)` |
| AI (V3) | `api.ai.summary(patientId)` |

## Tests

- Unit: `dosePattern` quantities; allergy class matching (amoxicillin vs penicillin → hit; paracetamol → miss); duplicate check.
- Component: Sign & save disabled until identity confirmed + ≥ 1 diagnosis or note; override reason required on an allergy warning.
- Component: workspace hides data on `GRANT_EXPIRED` but keeps the form values.
- e2e: golden path step 5 (call next → consent → consult → sign) and visibility in Patient/Pharmacy/Lab.
