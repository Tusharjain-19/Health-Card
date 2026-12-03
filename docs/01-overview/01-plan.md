# HealthCard - 01-plan.md

> How we build: methodology, phases, sprints, quality gates.

---

## 1. Methodology

**Iterative-incremental (Agile, Scrum-lite for a solo builder), documentation-first.**

Why this model and not pure Waterfall: Waterfall needs every requirement frozen before coding. Ours will change once screens exist and get shown to people. Pure Agile with no docs is how the old repo ended up with 4 empty apps and a fake backend. So we combine them:

1. **Design up front, at the level of contracts.** Data model, API contract, access rules and screen list are fixed in docs *before* code. These are expensive to change later.
2. **Build in vertical increments.** One panel per sprint, end-to-end (screens → data layer → mock data → tests). Each sprint ends with something demo-able.
3. **Closed-loop execution for every task/sprint:**
   `Plan` → `Code` → `Test` → `Verify & Acknowledge` (confirm whether every requirement and UI/UX check passes) → if any gap or failure, `Re-plan → Re-code → Re-test` → only then **Push to Production**.
4. **Docs are living.** A change in code that contradicts a doc is a bug in one of them. Fix the doc in the same commit.

SDLC phases map like this:

| Phase | Output | Where |
|---|---|---|
| Requirements | Vision + requirement IDs | `00-vision.md`, `panels/*/workflow.md` |
| System design | Architecture, DB, API, connections | `02-architecture.md`, `database.md`, `connection.md`, `panels/*/backend.md` |
| UI design | Design system, panel screens | `design.md`, `designcard.md`, `panels/*/design.md` |
| Implementation | Code per sprint | `apps/web`, later `apps/api` |
| Testing | Unit, component, e2e | `panels/*/frontend.md` §Tests, `deployment.md` CI |
| Deployment | Live demo URL | `deployment.md` |
| Maintenance | Changelog, ADRs | `CHANGELOG.md`, `docs/adr/` |

---

## 2. Releases

| Release | Scope | Exit criteria |
|---|---|---|
| **V1 - Clickable product** | All 8 panels in React + TS, mock data layer, simulated OTP, card rendering, cross-tab sync | Every P0 requirement demo-able; e2e "golden path" passes (§5) |
| **V2 - Real backend** | Node/Express API, PostgreSQL, real auth, file storage, server-side IDs and tokens | Same UI, `VITE_DATA_MODE=api`; all P0 work against the real API |
| **V3 - Extras** | AI summary, real SMS OTP, PDF card generation, lab trends, ABHA linking research | Per feature |

---

## 3. Sprint plan (1 sprint = 1 week, solo)

| Sprint | Goal | Key requirement IDs | Demo at end |
|---|---|---|---|
| **S0** | Docs complete and reviewed | - | This folder |
| **S1** | Foundation: repo, Tailwind theme, UI kit, router, role switcher, data-service layer, seed data, ID utils + tests, card component | ARCH, DB seed | Login as any role → empty panel shell; card renders from seed |
| **S2** | Public site + Apply (patient and org) + public scan page | PUB-01…PUB-13 | Submit an application; scan sample QR → public view |
| **S3** | Platform Admin | ADM-01…ADM-14 | Approve application → Health ID + card issued; approve doctor → Doctor ID |
| **S4** | Patient | PAT-01…PAT-15 | Digital card, timeline, approve OTP request, block card |
| **S5** | Hospital | HSP-01…HSP-14 | Add doctor (goes to admin), OPD visit, admission/discharge |
| **S6** | Doctor | DOC-01…DOC-15 | Scan → OTP → summary → prescription saved → visible to patient |
| **S7** | Lab + Pharmacy | LAB-*, PHR-* | Lab uploads result → doctor sees; pharmacy dispenses prescription |
| **S8** | Insurance + polish + e2e + deploy | INS-*, tests | Full golden path on a public URL |
| S9–S12 | V2 backend (see `panels/*/backend.md`) | - | Same demo, real DB |

**Rule:** if a sprint slips, cut P1 items, never P0 and never tests.

---

## 4. Definition of Done (each requirement)

- [ ] Requirement ID referenced in the commit message and code comment where non-obvious
- [ ] Screen matches `panels/<panel>/design.md` (or the doc is updated)
- [ ] All data goes through `api.*` (data-service layer); **no direct `localStorage` in components**
- [ ] Permission check in the service (a role that shouldn't call it gets `FORBIDDEN`)
- [ ] Audit event written for every read of patient data and every write
- [ ] Forms validated with the shared Zod schema
- [ ] Loading, empty and error states exist
- [ ] Works at 360 px wide (patient, pharmacy) or 1280 px (others) with zero horizontal overflow
- [ ] Fast & responsive: 60/120fps GPU-composited transitions (`transform`/`opacity`), route transitions < 100 ms, optimistic UI feedback on mutations, skeleton loaders (no blocking spinners)
- [ ] Every button & interactive control is clickable and wired end-to-end (zero dead buttons)
- [ ] Human-crafted brand UI: adheres strictly to `docs/03-design/design.md` (`Plus Jakarta Sans` + `IBM Plex Sans` + `IBM Plex Mono`, warm editorial palette, glassmorphism on floating/sticky surfaces)
- [ ] Verified & acknowledged: all unit/component/e2e tests pass after final edit before pushing to production
- [ ] Unit/component test for the logic; e2e if it is on the golden path
- [ ] No real person, hospital or government branding in data or UI

---

## 5. Golden path (the demo story, also the main e2e test)

1. **Ananya** applies for a card on the public site → status "Submitted".
2. **Nandi Care Hospital** applies as a hospital → status "Submitted".
3. **Platform Admin** approves both → Ananya gets Health ID `5821 47390 16286` + card; hospital gets `HSP …` + login.
4. Hospital adds **Dr. Farhan Siddiqui** with his registration certificate → admin approves → Doctor ID `31742 90581`.
5. Ananya visits; **Dr. Farhan** scans her card → OTP arrives on her phone (simulator) → she approves → he sees her summary → writes a consultation + prescription + lab order.
6. **Ananya** opens her app → new visit and prescription on the timeline; "Dr. Farhan viewed your record" in the access log.
7. **Pulse Diagnostics** (lab) scans → OTP → uploads CBC result + PDF → doctor and patient both see it.
8. **Gulmohar Pharmacy** scans → OTP → sees only the active prescription → dispenses.
9. **Insurer** receives Ananya's claim share for that visit → verifies "treated at Nandi Care on 03/12/2026".
10. Ananya reports her card **lost** → old QR shows "not active" → replacement issued, same Health ID.

---

## 6. Git workflow

- `main` = always deployable. Work on `feat/<panel>-<short>` branches, merge via PR (yes, even solo: the PR is your review checkpoint).
- Commits: Conventional Commits with the requirement ID: `feat(doctor): prescription form [DOC-08]`.
- Tags per release: `v1.0.0`, `v2.0.0`.
- `CHANGELOG.md` updated at each sprint end.

## 7. Architecture Decision Records

Every decision that is hard to reverse gets one page in `docs/adr/NNNN-title.md`: Context → Decision → Consequences. Start with:
- `0001-one-react-app-not-seven.md`
- `0002-data-service-layer-mock-then-api.md`
- `0003-14-digit-health-id-verhoeff.md`
- `0004-qr-token-not-data.md`
- `0005-otp-consent-for-providers.md`

## 8. Risks

| Risk | Mitigation |
|---|---|
| Scope creep (7 panels, one builder) | P0 only per sprint; P1 only if sprint finishes early |
| Mock layer leaks into UI (direct storage calls) | Lint rule: ban `localStorage` outside `src/services/mock/` |
| Demo looks fake | Realistic fictional seed data; OTP via visible phone simulator |
| Rework when backend arrives | API contract fixed now in `backend.md`; mock implements the same contract |
| Legal/branding issues | No govt marks; fictional data; disclaimer on card and site |
