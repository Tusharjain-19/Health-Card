# Pharmacy - frontend.md

## Routes (under `/pharmacy`, guard: role ∈ `pharmacist|org_admin`, org type `pharmacy`)

| Path | Page | Req |
|---|---|---|
| `/pharmacy` | `PharmacyScanPage` | PHR-02, 03 |
| `/pharmacy/patient/:patientId` | `PharmacyPrescriptionsPage` | PHR-04, 05, 07 |
| `/pharmacy/done/:dispensationId` | `DispenseDonePage` | PHR-05, 08 |
| `/pharmacy/lookup` | `RxLookupPage` | PHR-06 |
| `/pharmacy/history` | `DispenseHistoryPage` | PHR-08 |
| `/pharmacy/staff` | `PharmacyStaffPage` (admin) | PHR-09 |

No other routes exist (PHR-10).

## Folder

```
panels/pharmacy/
├── routes.tsx, layout/PharmacyLayout.tsx (top bar only, mobile-first)
├── pages/…
├── components/{RxCard,DispenseRow,QtyStepper,SubstituteDialog,DispenseConfirm,DispenseSlip}.tsx
├── logic/remaining.ts                   # prescribed − Σ dispensed, per item
└── hooks/{useActivePrescriptions,useDispense,useDispenseHistory}.ts
```

## Key logic

- `remaining(item, dispensations)` computed server-side; client mirrors it for instant UI and tests.
- `QtyStepper` max = remaining; min 0.
- On `DispenseDonePage` unmount or **Next patient**: `queryClient.removeQueries(['pharmacy','patient',id])` so data isn't left in cache.
- Camera: `html5-qrcode` with the rear camera preferred (`facingMode: environment`).

## Data calls

| Hook | Calls |
|---|---|
| scan/consent | `api.cards.resolveForProvider`, `api.patients.findByHealthId`, `api.access.requestOtp({purpose:'dispensing'})`, `.verifyOtp` |
| `useActivePrescriptions(patientId)` | `api.prescriptions.activeForPharmacy(patientId)` |
| `useDispense` | `api.dispensing.create({prescriptionId, items:[{itemId, qty, substitutedWith?, notAvailable?}]})` |
| lookup | `api.prescriptions.findByRxNo(rxNo)` → returns `{patientIdentity}` only until consent |
| `useDispenseHistory` | `api.dispensing.history({from, to, page})` |
| flag | `api.notifications.flagToDoctor({prescriptionId, note})` |

## Tests

- Unit: `remaining` with multiple partial dispenses and an amended Rx.
- Component: QtyStepper can't exceed remaining; expired Rx shows a blocked state.
- Component: data is cleared after Next patient.
- e2e: golden path step 8.
