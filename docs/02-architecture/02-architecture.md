# HealthCard — 02-architecture.md

> What we use, why, and how the pieces fit.

---

## 1. Tech stack

### Frontend (V1 and V2)

| Concern | Choice | Why |
|---|---|---|
| Language | **TypeScript** (strict) | Catches shape mismatches between panels and data at compile time |
| UI library | **React** | Decision D4 |
| Build tool | **Vite** | Fast dev server; static build deploys anywhere |
| Routing | **React Router** (data router) | Nested layouts per panel, route guards per role |
| Styling | **Tailwind CSS** + CSS variables for tokens | Per-panel theme = swap 3 variables |
| Components | **shadcn/ui** (copied into repo, Radix primitives) | Accessible dialogs, menus, tabs; we own the code |
| Icons | **lucide-react** | One icon set, no emojis |
| Server state | **TanStack Query** | Caching, loading/error states; works the same with mock or real API |
| Client state | **Zustand** | Session (current user, role, org) and phone-simulator state only |
| Forms | **React Hook Form + Zod** | Same Zod schemas validate in UI (V1) and API (V2) |
| Dates | **date-fns** (+ `date-fns-tz` for IST) | Small, tree-shakable |
| QR generate | **qrcode** | Card + digital card |
| QR scan | **html5-qrcode** (camera) + manual Health ID entry fallback | Works on laptop webcam and phone |
| Charts | **Recharts** | Lab trends, admin stats |
| Tests | **Vitest** + **Testing Library**; **Playwright** e2e | Fast unit tests; golden-path e2e |
| Lint/format | ESLint + Prettier | Includes a rule banning `localStorage` outside the mock folder |

### Backend (V2)

| Concern | Choice | Why |
|---|---|---|
| Runtime | **Node.js** (LTS) + TypeScript | Same language and Zod schemas as the frontend |
| Framework | **Express** | Simple, well documented; every `backend.md` maps 1:1 to routers |
| ORM | **Prisma** | Typed queries, migrations in git |
| Database | **PostgreSQL** hosted on **Supabase** (Mumbai region) | Relational health data, data stays in India, free tier |
| File storage | Supabase Storage (private buckets, signed URLs) | Reports, prescriptions, KYC documents |
| Auth | JWT access token (15 min) + httpOnly refresh cookie; bcrypt/argon2 passwords; OTP for patients | Standard, explainable in a viva |
| Validation | Zod (shared package) | One schema, two places |
| API docs | OpenAPI generated from Zod (`zod-to-openapi`) | Swagger UI at `/docs` |
| Tests | Vitest + Supertest | Endpoint and permission tests |

**Why not Supabase-only (no Express):** it would work, but then per-panel `backend.md` files become row-level-security policies instead of a readable API. For a project that must be explained and examined, an explicit API layer is clearer. Supabase is still used for Postgres + Storage.

---

## 2. Repository structure (monorepo, pnpm workspaces)

```
healthcard/
├── docs/                         # this folder
├── apps/
│   ├── web/                      # V1: the only app
│   │   ├── src/
│   │   │   ├── app/              # router, providers, layouts
│   │   │   ├── panels/
│   │   │   │   ├── public/       # one folder per panel, same internal shape:
│   │   │   │   ├── admin/        #   pages/ components/ hooks/ routes.tsx
│   │   │   │   ├── patient/
│   │   │   │   ├── hospital/
│   │   │   │   ├── doctor/
│   │   │   │   ├── lab/
│   │   │   │   ├── pharmacy/
│   │   │   │   └── insurance/
│   │   │   ├── components/       # shared UI (ui/ = shadcn, health/ = domain widgets)
│   │   │   ├── services/
│   │   │   │   ├── api/          # interfaces + factory (mock | http)
│   │   │   │   ├── mock/         # V1 implementation (the ONLY place storage is touched)
│   │   │   │   └── http/         # V2 implementation (fetch → /api/v1)
│   │   │   ├── stores/           # zustand: session, phone simulator
│   │   │   ├── lib/              # format, guards, query keys
│   │   │   └── styles/
│   │   └── e2e/                  # Playwright
│   └── api/                      # V2: Express server (empty in V1)
│       ├── src/{routes,services,middleware,jobs}/
│       └── prisma/schema.prisma
├── packages/
│   └── shared/                   # used by web AND api
│       ├── src/types/            # entity types (mirror database.md)
│       ├── src/schemas/          # Zod schemas
│       ├── src/ids/              # Health/Doctor/Org ID generate + validate (Verhoeff)
│       ├── src/permissions/      # roles, scopes, who-can-do-what table
│       └── src/seed/             # fictional seed data (V1 mock + V2 db seed)
└── package.json / pnpm-workspace.yaml
```

**One app, not eight.** Panels are route sections (`/admin/*`, `/doctor/*` …) with their own layout and theme. They share components, types and the data layer. Splitting into separate apps later is possible, because each panel folder is self-contained.

---

## 3. Layers

```
┌────────────── UI (panels/*/pages, components) ──────────────┐
│  React components. Never know where data comes from.         │
├────────────── Hooks (panels/*/hooks) ────────────────────────┤
│  useQuery/useMutation wrappers: usePatientSummary(id) …       │
├────────────── Data-service interface (services/api) ─────────┤
│  api.patients.get(), api.access.requestOtp(), …               │
│  Typed with packages/shared types. Same contract as backend.md│
├───────────────┬──────────────────────────────────────────────┤
│  mock/  (V1)  │  http/  (V2)                                  │
│  in-memory DB │  fetch('/api/v1/...') with JWT                │
│  + localStorage persistence                                   │
│  + BroadcastChannel sync across tabs                          │
│  + same permission + audit rules                              │
└───────────────┴──────────────────────────────────────────────┘
```

Switch: `VITE_DATA_MODE=mock | api`.

**The mock is not a toy.** It enforces the same permission checks, consent grants and audit logging as the real backend will, so the UI is built against real rules from day one. In V2 those rules move server-side, and the mock remains for tests and offline demos.

### Cross-tab sync (V1 demo feature)
Open the Doctor panel in one tab and the Patient panel in another. A write in one tab is broadcast via `BroadcastChannel('healthcard')`, and the other tab invalidates its queries and refreshes. This makes the "one record, many panels" idea visible in a demo.

---

## 4. Roles

| Role | Panel | Belongs to |
|---|---|---|
| `platform_admin` | Admin | HealthCard |
| `patient` | Patient | self |
| `org_admin` | Hospital / Lab / Pharmacy / Insurance (admin screens) | an organisation |
| `front_desk` | Hospital | hospital |
| `nurse` | Hospital (ward screens) | hospital |
| `doctor` | Doctor | one or more hospitals (affiliations) |
| `lab_tech`, `pathologist` | Lab | lab |
| `pharmacist` | Pharmacy | pharmacy |
| `claims_officer` | Insurance | insurer |

One user can hold several roles (e.g. a doctor who is also a patient). After login, the user picks the context: "Dr. Farhan @ Nandi Care" or "Farhan (my health)". The current context is shown in the top bar at all times.

**V1 login:** a demo login screen lists seed users grouped by role ("Log in as…"), plus a normal mobile/password form that accepts seed credentials. Both go through `api.auth`.

---

## 5. Non-functional targets

| Area | Target |
|---|---|
| Performance | First load < 3 s on 4G; panel switch < 300 ms (lazy-loaded panel bundles) |
| Accessibility | WCAG 2.2 AA: keyboard reachable, labels on all inputs, 4.5:1 contrast, 44 px touch targets |
| Responsiveness | Patient and Pharmacy: mobile-first (360 px+). Others: desktop-first (1280 px+), usable on tablet |
| Language | English in V1; all strings via `t()` so Hindi/Kannada can be added |
| Browser | Latest Chrome, Edge, Firefox, Safari; Android Chrome |
| Privacy | No real data. No analytics in V1. |
