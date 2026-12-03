# Patient — frontend.md

## Routes (under `/patient`, guard: role `patient`, context = self)

| Path | Page | Req |
|---|---|---|
| `/patient` | `PatientHome` | PAT-02 |
| `/patient/card` | `MyCardPage` | PAT-03, 10 |
| `/patient/card/qr` | `FullscreenQrPage` | PAT-03 |
| `/patient/records` | `TimelinePage` | PAT-04 |
| `/patient/records/:type/:id` | `RecordDetailPage` (`encounter|prescription|lab-report|admission|document`) | PAT-05, 06, 07 |
| `/patient/medicines` | `PrescriptionsPage` | PAT-06 |
| `/patient/lab` | `LabReportsPage` | PAT-07 |
| `/patient/access` | `AccessPage` (tabs: requests, active, history) | PAT-08, 09, 11 |
| `/patient/insurance/:claimId` | `ClaimSharePage` | PAT-12 |
| `/patient/profile` | `ProfilePage` | PAT-13 |
| `/patient/notifications` | `NotificationsPage` | PAT-14 |

## Folder

```
panels/patient/
├── routes.tsx, layout/PatientLayout.tsx (top bar + BottomTabBar)
├── pages/…
├── components/
│   ├── AccessRequestCard.tsx, ApproveSheet.tsx, ActiveGrantRow.tsx (countdown)
│   ├── CardFlip.tsx (uses shared HealthCard), CardTracker.tsx, ReportCardProblemDialog.tsx
│   ├── TimelineFilters.tsx, EncounterDetail.tsx, LabTrendChart.tsx
│   └── PublicProfilePreview.tsx
├── hooks/{useMyPatient,useTimeline,useAccessRequests,useGrants,useMyCard,useClaims,useAccessLog}.ts
└── pwa/ (manifest, service worker via vite-plugin-pwa: cache card PNG + QR)
```

## Data calls

| Hook | Calls |
|---|---|
| `useMyPatient` | `api.patients.me()`, `api.patients.updateMe(patch)` |
| `useTimeline(filters)` | `api.patients.timeline(meId, filters)` (infinite query, 20 per page) |
| `useRecord(type,id)` | `api.encounters.get` / `api.prescriptions.get` / `api.labs.getReport` / `api.admissions.get` / `api.documents.get` |
| `useAccessRequests` | `api.access.myRequests()`, `.approve(id, {scopes, durationMinutes})`, `.reject(id)` |
| `useGrants` | `api.access.myGrants()`, `.revoke(grantId)` |
| `useAccessLog` | `api.audit.myLog(filters)` |
| `useMyCard` | `api.cards.mine()`, `.reportProblem({reason})`, `.history()` |
| `useClaims` | `api.claims.myRequests()`, `.share(claimId, {encounterIds, documentIds, expiresAt})`, `.revokeShare(shareId)` |
| notifications | `api.notifications.list()`, `.markRead(id)` |

Live updates: `useSyncEvents()` invalidates `accessRequests`, `grants`, `timeline` on `grant.*`, `encounter.*`, `rx.*`, `lab.*` events.

## UI rules in code

- No edit/delete actions are rendered for clinical records. The API would reject them anyway, so this is defence in depth.
- Countdown uses `expiresAt` from the server; re-syncs on focus.
- Format Health ID with the shared `formatHealthId()`; never hand-format.

## Tests

- Component: ApproveSheet keeps `identity` locked; duration options; reject path.
- Component: blocked card hides QR and shows the ribbon.
- Unit: timeline filter → query params.
- e2e: golden path step 5 (approve from app), step 6 (see records + access log), step 10 (lost card).
