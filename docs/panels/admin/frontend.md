# Platform Admin — frontend.md

## Routes (all under `/admin`, guard: role `platform_admin`)

| Path | Page | Req |
|---|---|---|
| `/admin` | `AdminDashboard` | ADM-01 |
| `/admin/applications` | `ApplicationsListPage` | ADM-02 |
| `/admin/applications/:id` | `ApplicationReviewPage` | ADM-03, 04, 05, 06 |
| `/admin/doctors/pending` | `DoctorQueuePage` | ADM-07 |
| `/admin/doctors/pending/:id` | `DoctorReviewPage` | ADM-07 |
| `/admin/cards/print-queue` | `PrintQueuePage` | ADM-08 |
| `/admin/directory/:entity` (`patients|orgs|doctors|users`) | `DirectoryPage` | ADM-09, 10 |
| `/admin/break-glass` | `BreakGlassReviewPage` | ADM-12 |
| `/admin/anomalies` | `AnomaliesPage` | ADM-13 |
| `/admin/audit` | `AuditExplorerPage` | ADM-11 |
| `/admin/settings` | `AdminSettingsPage` | ADM-14 |

## Folder

```
panels/admin/
├── routes.tsx, layout/AdminLayout.tsx
├── pages/…
├── review/
│   ├── ReviewSplit.tsx               # data pane + DocumentViewer pane
│   ├── checklists.ts                 # per application type, data-driven
│   ├── DecisionBar.tsx               # Request info / Reject / Approve
│   ├── DuplicateCheckPanel.tsx
│   └── ApproveResultDialog.tsx       # shows generated ID + HealthCard
├── print/{PrintQueueTable,CardPrintSheet,DispatchDialog}.tsx
└── hooks/{useApplications,useReview,useDoctorQueue,usePrintQueue,useAudit,useDirectory}.ts
```

## Key logic

- `checklists.ts`: `Record<ApplicationType, {id, label, field?: string}[]>`. Approve enabled only when every id is ticked; the ticks are sent with the approve call for audit.
- `CardPrintSheet`: renders `<HealthCard side="front">` and `side="back"` at CR80 size; print via `window.print()` with `@page { size: 85.6mm 54mm; margin: 0 }`. PNG export with `html-to-image` (2×).
- Tables use server-side pagination params (`page`, `pageSize`, `sort`, filters) even in mock mode, so V2 needs no UI change.

## Data calls

| Hook | Calls |
|---|---|
| `useApplications(filters)` | `api.applications.list` |
| `useReview(id)` | `api.applications.get`, `.claim`, `.requestInfo`, `.reject`, `.approve` |
| `useDuplicateCheck(id)` | `api.patients.duplicateCheck(applicationId)` |
| `useDoctorQueue` | `api.orgs.listPendingDoctors`, `api.orgs.approveDoctor`, `.rejectDoctor` |
| `usePrintQueue` | `api.cards.listPrintQueue`, `.markPrinted`, `.markDispatched`, `.markDelivered` |
| `useDirectory(entity)` | `api.patients.directory`, `api.orgs.list`, `api.orgs.doctors`, `api.auth.users`; `.suspend`, `.reactivate`; `api.cards.block`, `.replace` |
| `useAudit(filters)` | `api.audit.query`, `.exportCsv` |
| break-glass | `api.access.listBreakGlass`, `.reviewBreakGlass` |
| settings | `api.dev.resetDemo()` (mock only) |

## Tests

- Unit: checklist completeness gate; duplicate-check matching (exact mobile, fuzzy name + DOB).
- Component: Approve disabled until checklist complete; Reject requires a reason.
- e2e: golden path step 3 (approve patient + hospital) and step 4 (approve doctor).
