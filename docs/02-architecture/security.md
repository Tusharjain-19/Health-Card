# HealthCard - security.md

> Academic project with real security design. V1 *simulates* (mock enforces the rules in the browser); V2 *enforces* on the server. Never claim V1 is secure; claim it is **designed** securely.

---

## 1. Authentication

| Actor | V1 (mock) | V2 (real) |
|---|---|---|
| Patient | Mobile + OTP via PhoneSimulator | Mobile + OTP (SMS provider, DLT registration needed in India); optional PIN |
| Staff, doctors, org admins | Mobile/email + password (seed creds) | Password (argon2id) + OTP as second factor |
| Platform admin | Same as staff | Password + TOTP authenticator app |

- Sessions (V2): access JWT 15 min in memory; refresh token in httpOnly, Secure, SameSite=Strict cookie, 7 days, rotated on use.
- Idle timeout on provider panels: 15 min → lock screen (shared hospital PCs).
- Lockout: 5 wrong passwords → 15 min lock; 3 wrong OTPs → request void.

## 2. Authorisation

Two checks on every patient-data call:
1. **Role check:** can this role call this action at all? (`permissions` table in `packages/shared`)
2. **Grant check:** does the caller have an active, unrevoked, unexpired grant for this patient covering the needed scope?

Platform admin **cannot** read clinical records. It manages accounts and audits.

## 3. Card and QR

- QR = `https://<domain>/c/<token>`; token 128-bit random; DB stores only `sha256(token)`.
- Public scan returns only the public profile fields the patient allows.
- Blocked/replaced/unknown token → identical "Card not active" response (no hint whether it ever existed).
- Rate limit `/c/:token`: 30/min per IP.
- Health ID lookup by providers requires login + rate limit (20/min per user) + a check-digit-valid ID.

## 4. Data protection

- TLS everywhere (V2 hosting default).
- Private storage buckets; files served via signed URLs that expire in 5 min.
- **Aadhaar:** store only document type + last 4 digits; uploaded image must be the *masked* Aadhaar.
- Logs and audit `meta` never contain clinical values, OTPs or tokens.
- Data residency: Supabase project in the Mumbai region.

## 5. Audit

Every read of patient data, every write, every grant/revoke, every card action and every admin decision is written to `audit_logs` (insert-only). The patient sees their own log; Admin sees all.

## 6. Threats and mitigations

| Threat | Mitigation |
|---|---|
| Photo of someone's card | Token shows public profile only; everything else needs OTP |
| Guessing Health IDs | 9×10¹² space; check digit; login + rate limit for lookup; identity only |
| Fake doctor | Hospital uploads registration → Admin verifies against council registry → Doctor ID only after approval |
| Fake hospital | Application + registration documents + Admin verification before any login exists |
| Staff snooping | OTP consent, expiry, patient-visible access log, Admin anomaly view (many patients, no encounters) |
| Wrong-patient entry | Mandatory identity confirmation; PatientHeader sticky on every screen; amend instead of edit |
| Break-glass abuse | Reason required, 30 min, patient notified, Admin review queue |
| Insurer overreach | No grants; only patient-shared claim items, with expiry |
| Lost card | Patient blocks in app instantly; replacement keeps Health ID |
| Stolen staff session | Short JWT, idle lock, OTP 2FA, Admin can disable user instantly |
| Malicious upload | Type + size whitelist, re-encode images (V2), virus scan (V3) |

## 7. Compliance notes (not legal advice)

- **DPDP Act 2023:** consent must be specific and withdrawable; give a privacy notice; name a grievance contact; delete when the purpose ends (subject to medical record retention rules).
- **Telemedicine Practice Guidelines 2020** apply only if teleconsult is added (out of scope).
- **State Emblem Act 2005:** no government emblems or names.
- Disclaimer in the site footer and on the card: "Academic project. Not a government service. Demo data only."
