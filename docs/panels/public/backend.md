# Public site — backend.md

> Contract implemented by `services/mock` in V1 and `apps/api/src/routes` in V2. Base path `/api/v1`.

## Endpoints

| Method | Path | Auth | Request | Response | Req |
|---|---|---|---|---|---|
| POST | `/auth/otp/request` | none | `{mobile, purpose: 'login'|'apply'|'track'}` | `{requestId, expiresAt}` | PUB-04, 09, 13 |
| POST | `/auth/otp/verify` | none | `{requestId, code}` | `{session}` (applicant or patient) | PUB-04, 09, 13 |
| POST | `/auth/login` | none | `{identifier, password}` | `{session, contexts[]}` | PUB-13 |
| POST | `/auth/context` | user | `{role, orgId?}` | `{session}` | PUB-13 |
| GET | `/applications/draft?type=` | applicant | — | `Application | null` | PUB-04 |
| POST | `/applications` | applicant | `{type}` | `Application(draft)` | PUB-05, 06 |
| PATCH | `/applications/:id` | applicant (owner) | `{payload}` partial | `Application` | PUB-05, 06, 10 |
| POST | `/applications/:id/documents` | applicant (owner) | multipart `{kind, file}` | `Document` | PUB-07 |
| DELETE | `/applications/:id/documents/:docId` | applicant (owner), only while draft/needs_info | — | 204 | PUB-07 |
| POST | `/applications/:id/submit` | applicant (owner) | — | `{refNo, status}` | PUB-08, 10 |
| GET | `/applications/track/:refNo` | applicant (OTP for that mobile) | — | `{refNo, type, status, history[], reviewNotes, flaggedFields[]}` | PUB-09 |
| GET | `/public/cards/:token` | none, rate-limited | — | `PublicProfile` or `CARD_INACTIVE` | PUB-11, 12 |
| POST | `/public/found-card` | none, rate-limited | `{token?, note, contact?}` | 204 | PUB-12 |

`PublicProfile = { photoUrl, name, age, sex, bloodGroup, allergies?: string[], emergencyContact?: {name, relation, mobile} }`

## Rules

- **Submit** validates the full payload with the type's Zod schema plus required documents; on failure → `VALIDATION` with field paths.
- Only one open application (`draft|submitted|under_review|needs_info`) per mobile per type.
- PATCH allowed only in `draft` or `needs_info`.
- `refNo` generated on first submit: `APP-<year>-<6-digit sequence>`.
- `/public/cards/:token`: hash token → look up `health_cards`. If not `active` or not found → `410 CARD_INACTIVE` with a fixed body, and pad the response time to a constant minimum (e.g. 150 ms) so blocked vs unknown can't be told apart.
- `allergies` and `emergencyContact` are included only if `patients.public_profile` allows them.

## Audit events

`application.created`, `application.submitted`, `application.resubmitted`, `document.uploaded`, `card.scanned_public` (card_events + audit, no actor), `card.scan_rejected`.

## Tables touched

`users`, `applications`, `documents`, `health_cards`, `card_events`, `patients` (read), `audit_logs`, `notifications`.

## V1 mock notes

- OTP: `mock/otp.ts` generates 6 random digits and pushes an SMS into the PhoneSimulator store; never auto-fills.
- Files: stored as data URLs in the mock store (cap total ~20 MB; warn when near).
- Rate limits simulated with in-memory counters.
