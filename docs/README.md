# HealthCard — Documentation Index

> Read in this order. Every code change must trace back to a requirement ID in a panel's `workflow.md`.

## Directory Structure

```text
docs/
├── README.md                  ← Documentation hub (this file)
├── 01-overview/               ← Product vision, scope, and sprint delivery plan
├── 02-architecture/           ← System architecture, scale design, DB, API contracts, security, deployment
│   └── adr/                   ← Architecture Decision Records
├── 03-design/                 ← UI design system and Health card specification
├── assets/
│   ├── card/                  ← Health card SVGs/PNGs and logo mark
│   └── diagrams/              ← System architecture diagrams
└── panels/                    ← Per-panel specifications (design, workflow, frontend, backend)
```

---

## 1. Overview & Planning (`01-overview/`)

| # | File | What it answers |
|---|---|---|
| 1 | [00-vision.md](01-overview/00-vision.md) | What we are building, locked decisions, ID scheme, access matrix |
| 2 | [01-plan.md](01-overview/01-plan.md) | Methodology, phases, sprints, Definition of Done, git workflow |

## 2. Architecture & Engineering (`02-architecture/`)

| # | File | What it answers |
|---|---|---|
| 3 | [02-architecture.md](02-architecture/02-architecture.md) | Tech stack, repo structure, layers, roles, how V1 (mock) becomes V2 (real) |
| 3b | [system-design.md](02-architecture/system-design.md) | Scale design: 10,000 people → 150 crore; capacity math, growth stages, cells, sharding, DR |
| 4 | [database.md](02-architecture/database.md) | Every entity, field, relation and enum, plus the mock-data seed plan |
| 5 | [connection.md](02-architecture/connection.md) | How panels share data: consent/OTP, scopes, cross-panel flows, events |
| 6 | [security.md](02-architecture/security.md) | Auth, roles, consent rules, audit, threat list |
| 7 | [deployment.md](02-architecture/deployment.md) | Environments, CI/CD, hosting for V1 and V2 |
| — | [adr/](02-architecture/adr/README.md) | Architecture Decision Records |

## 3. Design & Visual Assets (`03-design/` & `assets/`)

| # | File | What it answers |
|---|---|---|
| 8 | [design.md](03-design/design.md) | Shared design system: tokens, components, per-panel themes |
| 9 | [designcard.md](03-design/designcard.md) | Physical and digital Health card spec ([`assets/card/`](assets/card)) |
| — | [assets/diagrams/](assets/diagrams) | Pilot and national-scale architecture diagrams |

## 4. Panels (`panels/`)

Each panel has 4 files:

| File | Contains |
|---|---|
| `design.md` | Persona, device, layout pattern, accent colour, screen wireframes |
| `workflow.md` | **Requirements (IDs)**, step-by-step workflows, state machines, edge cases |
| `frontend.md` | Routes, folder structure, components, data calls, forms and validation, tests |
| `backend.md` | API endpoints (method, path, role, request, response), permission checks, audit events, tables touched |

| Code | Panel | Folder | Build order |
|---|---|---|---|
| PUB | Public site + Apply | [panels/public](panels/public) | 1 |
| ADM | Platform Admin | [panels/admin](panels/admin) | 2 |
| PAT | Patient | [panels/patient](panels/patient) | 3 |
| HSP | Hospital | [panels/hospital](panels/hospital) | 4 |
| DOC | Doctor | [panels/doctor](panels/doctor) | 5 |
| LAB | Laboratory | [panels/lab](panels/lab) | 6 |
| PHR | Pharmacy | [panels/pharmacy](panels/pharmacy) | 7 |
| INS | Insurance | [panels/insurance](panels/insurance) | 8 |

---

## Conventions used in all docs

- **Requirement IDs:** `<PANEL>-<NN>`, e.g. `DOC-07`. Priority **P0** = V1 must-have, **P1** = V1 if time allows, **P2** = V2.
- **Dates:** stored as ISO 8601 UTC, shown as `DD/MM/YYYY` in IST.
- **Money:** `₹` integers in paise in data, formatted `₹1,250.00` in the UI.
- **"V1" = frontend + mock data. "V2" = real backend + database.**
- All names, hospitals and IDs in examples and seed data are **fictional**.
