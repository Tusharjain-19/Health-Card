# Laboratory — frontend.md

## Routes (under `/lab`, guard: role ∈ `lab_tech|pathologist|org_admin`, org type `lab`)

| Path | Page | Roles | Req |
|---|---|---|---|
| `/lab` | `LabDashboard` | all | LAB-02 |
| `/lab/check-in` | `LabCheckInPage` | tech, admin | LAB-03, 04 |
| `/lab/worklist` | `WorklistPage` (`?tab=`) | all | LAB-05, 06 |
| `/lab/samples/:sampleId` | `ResultEntryPage` | tech | LAB-06 |
| `/lab/signoff` | `SignoffQueuePage` | pathologist | LAB-07 |
| `/lab/signoff/:reportId` | `SignoffPage` | pathologist | LAB-07, 08 |
| `/lab/reports` | `LabReportsPage` | all | LAB-10 |
| `/lab/reports/:reportId/print` | `LabReportPrintPage` | all | LAB-12 |
| `/lab/catalogue` | `TestCataloguePage` | admin | LAB-09 |
| `/lab/staff` | `LabStaffPage` | admin | LAB-11 |

## Folder

```
panels/lab/
├── routes.tsx, layout/LabLayout.tsx
├── pages/…
├── checkin/{OpenOrdersList,WalkInTestPicker,CollectSampleDialog,SampleLabel}.tsx
├── results/{ResultGrid,ResultRow,flagging.ts,rangeLookup.ts}.tsx/ts
├── signoff/{SignoffSplit,CriticalList}.tsx
├── data/test-catalogue.seed.json     # CBC, LFT, KFT, Lipid, HbA1c, FBS/PPBS, TSH, Urine R/M, CRP, Vit D, B12
└── hooks/{useWorklist,useSample,useReportDraft,useSignoff,useCatalogue}.ts
```

## Key logic

- `rangeLookup(test, param, {sex, ageYears})` → `{low, high, text, unit}` from the catalogue (age bands: 0–1, 1–12, 13–17, 18+).
- `flagging(value, range)`: `< low` → L; `> high` → H; `< low × 0.7` or `> high × 1.5` (or explicit critical limits in the catalogue) → LL/HH; text results → `A` when not matching the normal text.
- `ResultGrid`: Enter moves down, Tab moves across; numeric fields accept a decimal point only; non-numeric parameters render a select or text.
- Draft autosave through `api.labs.saveDraft` every 5 s.
- Sample label: 50 × 25 mm print CSS, Code 128 barcode (`jsbarcode`).

## Data calls

| Hook | Calls |
|---|---|
| check-in | `api.cards.resolveForProvider`, `api.patients.findByHealthId`, `api.access.requestOtp`, `.verifyOtp` |
| orders | `api.labs.openOrdersForPatient(patientId)`, `api.labs.createWalkIn(patientId, tests, referrer?)` |
| `useSample` | `api.labs.collectSample(orderId|walkInId, {sampleType, collectedAt})` |
| `useReportDraft` | `api.labs.getDraft(sampleId)`, `.saveDraft`, `.submitForSignoff`, `api.documents.upload({ownerType:'lab_report'})` |
| `useSignoff` | `api.labs.signoffQueue()`, `.signAndPublish(reportId)`, `.amend(reportId, {patch, reason})` |
| `useWorklist(tab)` | `api.labs.worklist({tab, page})` |
| `useCatalogue` | `api.labs.catalogue()`, `.upsertTest` |

## Tests

- Unit: flagging (L/H/LL/HH/no range/unit mismatch); rangeLookup by sex and age.
- Component: Submit disabled while required parameters are empty; critical row styling.
- e2e: golden path step 7 (check-in → collect → enter → sign → doctor + patient see it).
