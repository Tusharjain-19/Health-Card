# HealthCard — deployment.md (common to all panels)

---

## 1. Environments

| Env | V1 | V2 | Data |
|---|---|---|---|
| **local** | `pnpm dev` → Vite on `localhost:5173` | + `apps/api` on `:4000`, Postgres via Docker or Supabase local | Seed |
| **preview** | Vercel preview per PR | Same + Render preview (optional) | Seed |
| **demo (prod)** | `healthcard-demo.vercel.app` (or custom domain) | Web on Vercel, API on Render, DB/Storage on Supabase (Mumbai) | Seed only. **Never real patient data.** |

## 2. V1 deployment (static)

- Build: `pnpm --filter web build` → `apps/web/dist`.
- Host: **Vercel** (or Netlify). Free tier is enough.
- SPA routing rewrite (`vercel.json`): all paths → `/index.html`, so `/doctor/patients/123` and `/c/<token>` deep links work.
- Env vars: `VITE_DATA_MODE=mock`, `VITE_APP_URL=https://healthcard-demo.vercel.app` (used to build QR URLs).
- A "Reset demo data" button in the top-bar menu reloads the seed, so the demo can be restarted between viewers.

## 3. V2 deployment

| Piece | Host | Notes |
|---|---|---|
| Web | Vercel | `VITE_DATA_MODE=api`, `VITE_API_URL` |
| API | Render web service (Node) | Health check `/api/v1/health`; region Singapore (closest available) or self-host in India |
| DB | Supabase Postgres, **ap-south-1 Mumbai** | Prisma migrations run in CI before deploy |
| Files | Supabase Storage, private buckets: `kyc`, `clinical`, `cards` | Signed URLs only |
| SMS (V3) | DLT-registered provider (e.g. MSG91) | Until then: OTP shown in the PhoneSimulator, flagged as demo |

API env vars: `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `REFRESH_SECRET`, `TOKEN_PEPPER`, `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` (server only), `CORS_ORIGIN`, `OTP_MODE=demo|sms`.

Secrets live only in the host's env settings; `.env.example` holds names, never values.

## 4. CI/CD (GitHub Actions)

```
on: pull_request, push to main
jobs:
  check:   pnpm install → lint → typecheck → vitest (shared, web, api)
  e2e:     build web (mock mode) → playwright golden path
  migrate: (V2, main only) prisma migrate deploy → seed demo
  deploy:  Vercel + Render auto-deploy from main after checks pass
```

Branch protection: `main` requires `check` + `e2e` green.

## 5. Release checklist

- [ ] All P0 requirements of the sprint pass DoD (`01-plan.md` §4)
- [ ] Golden-path e2e green on preview URL
- [ ] `CHANGELOG.md` + version tag
- [ ] Docs updated for any contract change
- [ ] Demo reset works; no console errors
- [ ] Disclaimer visible (footer + card)

## 6. Backups and recovery (V2)

- Supabase daily backups (free tier: check current retention); weekly manual `pg_dump` to a private location.
- Seed script can rebuild the demo database from zero in under a minute.

## 7. Monitoring

- V1: none required.
- V2: Render logs + `/health`; Sentry (free tier) for frontend and API errors, with PII scrubbing on.
