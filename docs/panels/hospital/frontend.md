# Hospital — frontend.md

## Routes (under `/hospital`, guard: role ∈ `org_admin|front_desk|nurse` with org type `hospital`)

| Path | Page | Roles | Req |
|---|---|---|---|
| `/hospital` | `HospitalDashboard` | all | HSP-02 |
| `/hospital/visit/new` | `NewVisitPage` | admin, desk | HSP-06 |
| `/hospital/opd` | `OpdQueuePage` | admin, desk | HSP-07 |
| `/hospital/admissions` | `WardsPage` | all | HSP-08, 09 |
| `/hospital/admissions/new` | `AdmitPage` | admin, desk | HSP-08 |
| `/hospital/admissions/:id` | `AdmissionDetailPage` | all | HSP-09, 10 |
| `/hospital/patients/:patientId` | `HospitalPatientView` | all (grant) | HSP-11, 12 |
| `/hospital/doctors` | `DoctorsPage` | admin (desk view) | HSP-03 |
| `/hospital/doctors/new` | `AddDoctorWizard` | admin | HSP-04 |
| `/hospital/staff` | `StaffPage` | admin | HSP-05 |
| `/hospital/settings` | `HospitalSettingsPage` | admin | HSP-13 |
| `/hospital/access-log` | `HospitalAccessLogPage` | admin | HSP-14 |

## Folder

```
panels/hospital/
├── routes.tsx, layout/HospitalLayout.tsx, nav.ts (role → items)
├── pages/…
├── visit/{IdentityConfirm,DoctorPicker,TokenSlip}.tsx
├── opd/{QueueBoard,QueueCard}.tsx                 # drag to reorder (dnd-kit)
├── wards/{BedGrid,AdmissionDrawer,VitalsForm,RoundNoteForm,DischargeForm}.tsx
├── doctors/{DoctorTable,AddDoctorSteps/*}.tsx
└── hooks/{useOpdQueue,useWards,useAdmission,useHospitalDoctors,useStaff}.ts
```

Shared from `components/health`: `ScanBox`, `PatientHeader`, `ConsentBar`, `OtpRequestDialog`, `TimelineItem`, `RxTable`, `DocumentViewer`.

## Data calls

| Hook | Calls |
|---|---|
| scan | `api.cards.resolveForProvider(token)` / `api.patients.findByHealthId(id)` |
| consent | `api.access.requestOtp({patientId, purpose, scopes, granteeUserId?})`, `.verifyOtp` |
| `useOpdQueue(doctorId?)` | `api.encounters.opdQueue`, `.createOpd`, `.reorder`, `.reassign`, `.cancel` |
| `useWards` | `api.admissions.wards()`, `.list` |
| `useAdmission(id)` | `api.admissions.get`, `.admit`, `.addVitals`, `.addRound`, `.transfer`, `.discharge` |
| `useHospitalDoctors` | `api.orgs.myDoctors()`, `api.orgs.addDoctor(payload)` (+ documents) |
| `useStaff` | `api.orgs.staff()`, `.addStaff`, `.deactivateStaff` |
| documents | `api.documents.upload({ownerType:'encounter'|'patient', patientId, …})` |

## Forms (Zod)

- `AddDoctorSchema`: council ∈ list, `registrationNumber` 3–20 alphanumerics with `/-`, `registrationYear` 1950–current, ≥ 1 qualification, mobile regex, required docs.
- `AdmitSchema`: wardId, bedId, admittingDoctorId, reason (min 5 chars).
- `DischargeSchema`: diagnosis ≥ 1, conditionAtDischarge enum, medicines array (same item schema as prescriptions), followUpOn optional ≥ today.

## Tests

- Component: Confirm-identity checkbox required before "Request consent" is enabled.
- Component: role-based nav hides Staff/Settings for front desk.
- Unit: queue reorder logic.
- e2e: golden path step 4 (add doctor) + an OPD registration that lands in the doctor's queue.
