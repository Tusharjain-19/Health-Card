# Insurance - backend.md

> Roles `claims_officer`, `org_admin` of an org with `type=insurer`. Base `/api/v1/insurance`. **No access grants**: authorisation is the `claim_shares` row.

## Endpoints

| Method | Path | Roles | Request | Response | Req |
|---|---|---|---|---|---|
| GET | `/dashboard` | all | - | `{byStatus, expiringShares[], staleAwaiting[]}` | INS-02 |
| POST | `/claims/match-patient` | all | `{healthId, name, dob}` | `{matchToken, maskedIdentity}` or `NOT_FOUND` (generic) | INS-03 |
| POST | `/claims` | all | `{matchToken, policyNo, claimNo, hospitalOrgId?, hospitalName?, admittedOn, dischargedOn?, claimedAmountPaise}` | `Claim(awaiting_patient)` + patient notified | INS-03 |
| GET | `/claims` | all | `?status&hospital&from&to&q&page` | `Page<ClaimListItem>` | INS-04 |
| GET | `/claims/:id` | all | - | `Claim + share{sharedAt, expiresAt, revokedAt} + items[] (summaries)` | INS-05 |
| GET | `/claims/:id/items/:type/:itemId` | all | - | full shared item (read-only) | INS-05 |
| PUT | `/claims/:id/checklist` | all | `{items: {key, result: 'ok'|'issue'|'na', note?}[]}` | `Claim` | INS-06 |
| POST | `/claims/:id/verify` | all | `{outcome: 'verified'|'discrepancy', note}` | `Claim` | INS-06 |
| POST | `/claims/:id/request-more` | all | `{note}` | `Claim(awaiting_patient)` + notification | INS-07 |
| POST | `/claims/:id/close` | all | `{note?}` | `Claim(closed)`; share `revoked_at=now` | INS-08 |
| GET | `/claims/:id/summary` | all | - | summary data / PDF | INS-09 |
| GET/POST | `/staff` | admin | `{name, mobile, role:'claims_officer'}` | `Staff` | INS-10 |

## Rules

- **Match:** exact Health ID (check digit valid) + case-insensitive normalised name + exact DOB → match. Any mismatch → the same `NOT_FOUND` response. 5 failures/hour per user → `RATE_LIMITED`.
- **Item read:** allowed only if `claim.insurer_org_id == session.orgId` **and** a `claim_shares` row exists for that claim with the item id in `encounter_ids`/`document_ids` (or a child record of a shared encounter: its notes, diagnoses, prescriptions, admission, lab reports linked to it), `expires_at > now`, `revoked_at is null`.
- Responses for shared items include provenance (org name + verified status, author, dates). Document URLs are signed for 5 min, and the UI watermarks the viewer.
- **INS-11:** no endpoint here touches `access_requests`/`access_grants`, card resolve or patient search. Generic patient endpoints reject org type `insurer`.
- Checklist keys: `identity`, `hospital`, `dates`, `diagnosis_consistent`, `documents_authentic`. `verify` requires all keys to be decided.

## Audit events

`claim.match_attempt` (success/fail, no PII in meta), `claim.created`, `claim.records_requested`, `claim.item_read`, `claim.checklist_saved`, `claim.verified|discrepancy`, `claim.closed`, `claim.unauthorised_read_attempt`.

## Tables touched

`insurance_claims`, `claim_shares`, `patients` (identity for match), shared clinical tables (read via share), `documents`, `audit_logs`, `notifications`. V2 adds `claim_checklists(claim_id, key, result, note, by, at)`.
