# Pharmacy — backend.md

> Roles `pharmacist`, `org_admin` of an org with `type=pharmacy`. Base `/api/v1/pharmacy`.

## Endpoints

| Method | Path | Roles | Request | Response | Req |
|---|---|---|---|---|---|
| GET | `/dashboard` | all | — | `{dispensedToday, partialOpen}` | PHR-02 |
| POST | `/scan` | all | `{token}` / `{healthId}` | `PatientIdentity` (incl. allergies) | PHR-03 |
| POST | `/access/request` | all | `{patientId}` (purpose `dispensing`) | `{requestId, expiresAt}` | PHR-03 |
| POST | `/access/verify` | all | `{requestId, otp}` | `AccessGrant` | PHR-03 |
| GET | `/patients/:id/prescriptions` | all (grant `prescriptions_active`) | — | `PharmacyRx[]` (status `active|partially_dispensed`, not expired) | PHR-04, 07 |
| POST | `/dispensations` | pharmacist | `{prescriptionId, items:[{itemId, qty, substitutedWith?, notAvailable?}]}` | `{dispensation, prescriptionStatus}` | PHR-05 |
| GET | `/rx/:rxNo` | all | — | `{patientIdentity}` (no items without a grant) | PHR-06 |
| POST | `/rx/:id/flag` | pharmacist | `{note}` | 204 (notifies prescribing doctor) | PHR-07 |
| GET | `/dispensations` | all | `?from&to&page` | `Page<Dispensation>` (this pharmacy) | PHR-08 |
| GET | `/dispensations/:id/slip` | all | — | slip data (author access) | PHR-08 |
| GET/POST | `/staff` | admin | `{name, mobile, role:'pharmacist', pharmacyCouncilRegNo}` | `Staff` | PHR-09 |

### `PharmacyRx` (deliberately narrow)
```ts
{ id, rxNo, issuedAt, validUntil, status, amendedAfterDispense: boolean,
  doctor: { name, doctorId, registrationNumber }, hospital: { name },
  items: { id, drugName, genericName, strength, form, dosePattern, timing, durationDays,
           quantity, dispensed, remaining, schedule?: 'H'|'H1'|'X' }[] }
```
No diagnosis, no notes, no encounter link.

## Rules

- Grant scope must include `prescriptions_active`; the query filters `status in (active, partially_dispensed) and valid_until >= today`.
- `POST /dispensations` (transaction): lock the prescription; for each item `qty ≤ remaining`; `substitutedWith.genericName == item.genericName && strength equal`; insert dispensation; recompute status (`dispensed` if all remaining = 0 or marked not-available-and-closed, else `partially_dispensed`); emit `dispense.created`; notify the patient.
- Expired or fully dispensed → `CONFLICT` with reason.
- Role `pharmacist` must have a pharmacy council registration number on file to dispense.
- **PHR-10:** the pharmacy router mounts no other patient endpoints; the generic patient endpoints reject org type `pharmacy` (`FORBIDDEN`) even with a grant.

## Audit events

`card.scanned_provider`, `grant.requested|created`, `rx.read_active`, `dispense.created`, `rx.flagged_to_doctor`, `dispense.slip_printed`.

## Tables touched

`prescriptions`, `prescription_items`, `dispensations`, `patients` (identity + allergies), `access_requests`, `access_grants`, `audit_logs`, `notifications`. Formulary schedule flags come from the shared `formulary.json` (V2: `drugs` reference table).
