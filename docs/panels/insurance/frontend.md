# Insurance - frontend.md

## Routes (under `/insurance`, guard: role ∈ `claims_officer|org_admin`, org type `insurer`)

| Path | Page | Req |
|---|---|---|
| `/insurance` | `InsuranceDashboard` | INS-02 |
| `/insurance/claims` | `ClaimsListPage` | INS-04 |
| `/insurance/claims/new` | `NewClaimPage` | INS-03 |
| `/insurance/claims/:claimId` | `CaseViewPage` | INS-05, 06, 07, 08 |
| `/insurance/claims/:claimId/summary` | `VerificationSummaryPrint` | INS-09 |
| `/insurance/staff` | `InsuranceStaffPage` (admin) | INS-10 |

No scan, patient search or timeline routes (INS-11).

## Folder

```
panels/insurance/
├── routes.tsx, layout/InsuranceLayout.tsx
├── pages/…
├── components/{PatientMatchStep,ClaimDetailsStep,SharedRecordList,SharedRecordDrawer,VerificationChecklist,ShareExpiryBadge,Watermark}.tsx
└── hooks/{useClaims,useClaim,useCreateClaim,useVerify}.ts
```

## Data calls

| Hook | Calls |
|---|---|
| `useCreateClaim` | `api.claims.matchPatient({healthId, name, dob})` → `{matchToken}`; `api.claims.create({matchToken, …details})` |
| `useClaims(filters)` | `api.claims.list` |
| `useClaim(id)` | `api.claims.get(id)` (includes share + shared item summaries) |
| record drawer | `api.claims.getSharedItem(claimId, itemType, itemId)` |
| `useVerify` | `api.claims.saveChecklist`, `.markVerified`, `.markDiscrepancy`, `.requestMore`, `.close` |

`matchToken` is an opaque, 10-minute token from a successful match, so `create` never takes a raw patient id from the client.

## Tests

- Component: mismatch shows the generic error only; rate-limit message after 5 failures.
- Component: expired share hides records and shows Request again.
- Component: Verified disabled until all checklist items are decided.
- e2e: golden path step 9.
