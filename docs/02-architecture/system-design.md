# HealthCard — system-design.md

> **Goal:** start with 10,000 people on a single small server, and have a design that can grow to **150 crore (1.5 billion) people** without a rewrite: only by adding stages that are already planned.
> Diagrams: `diagrams/stage1-pilot.svg`, `diagrams/national-cells.svg` (PNG previews alongside).

---

## 0. How to read this document

| Section | Answers |
|---|---|
| 1 | What the system must do, and how well (functional + non-functional requirements) |
| 2 | How big it gets: back-of-envelope numbers for 10k and for 150 crore |
| 3 | The core idea that lets it scale: **everything is keyed by patient** |
| 4 | The 4 growth stages, what triggers each, and what changes |
| 5 | Day-one architecture (10,000 people) in detail |
| 6 | National architecture (150 crore) in detail: cells, routing, services |
| 7 | Hot paths with latency budgets (scan, consent, read, write) |
| 8 | Data: sharding, consistency, caching, storage tiers, search |
| 9 | Events, audit, notifications at scale |
| 10 | Reliability: SLOs, failure modes, disaster recovery |
| 11 | Security at scale |
| 12 | Observability, load testing, cost |
| 13 | Rules we follow from day one so that scaling is never a rewrite |
| 14 | Trade-offs and alternatives considered (viva questions) |

---

## 1. Requirements

### 1.1 Functional (summary; details in `panels/*/workflow.md`)
1. Register people and organisations; verify; issue Health IDs, Doctor IDs, Org IDs, cards.
2. Resolve a card's QR token → public view or provider flow.
3. Consent: providers request access; patient approves by OTP or in app; grants expire and can be revoked instantly.
4. Read and append clinical records (visits, prescriptions, lab reports, admissions, documents) from many organisations into one patient record.
5. Pharmacy dispensing, lab result publishing, insurer claim verification via patient shares.
6. Full audit of every access; the patient can see it.

### 1.2 Non-functional

| Property | Target | Why it matters here |
|---|---|---|
| Availability: scan + consent path | **99.95 %** (≈ 22 min downtime/month) | A down system at an OPD counter blocks treatment |
| Availability: everything else | 99.9 % | |
| Latency (server, p95) | Scan → identity < 300 ms · record read < 400 ms · write < 600 ms · OTP sent < 5 s | Doctors have 3–8 min per patient |
| Consistency | **Revoke and block are strongly consistent** (effective in ≤ 2 s everywhere). Timeline views may lag ≤ 5 s. | Consent is a legal promise; a timeline is not |
| Durability | Clinical records and audit: never lost (RPO ≤ 1 min from stage 3) | Medical-legal record |
| Data residency | All personal data stored and processed **in India** | DPDP Act + health-data expectations |
| Security | Consent-checked every read; encryption in transit and at rest; immutable audit | Health data is the most sensitive category |
| Scalability | Linear: add capacity by adding cells, not by redesigning | 10k → 1.5B is a 150,000× jump |
| Cost | Pilot < ₹25k/month; national cost per person per year in paise, not rupees | Public-good economics |

---

## 2. Capacity estimation (back-of-envelope)

### 2.1 Assumptions (stated so they can be challenged)

| Assumption | Value |
|---|---|
| Registered people (national) | 150 crore = 1.5 × 10⁹ |
| Healthcare events per person per year (OPD visit, lab test, pharmacy purchase, admission) | 4 |
| Share of a day's events inside the 4 busiest OPD hours | 60 % |
| Seasonal surge multiplier (monsoon fevers, epidemics) | 2× |
| Provider-side API calls per event (scan, consent, summary, timeline, writes, polling) | 40 |
| Patient-app daily active users | 10 % of registered; 15 calls each per day; peak = 3× average |
| OTP/approval requests per event | 2.5 (doctor, lab, pharmacy) |
| Audit entries per event | 25 |
| Structured data per event (rows + indexes) | ~12 KB |
| Events with a document (PDF/image) | 60 %, average 500 KB |

### 2.2 National scale (150 crore people)

| Quantity | Calculation | Result |
|---|---|---|
| Events per year | 1.5 B × 4 | **6 billion** |
| Events per day | 6 B ÷ 365 | **≈ 1.64 crore (16.4 M)** |
| Peak events per second | 16.4 M × 0.6 ÷ 14,400 s × 2 | **≈ 1,400 /s** |
| Provider API peak | 1,400 × 40 | ≈ 55,000 RPS |
| Patient app peak | 150 M DAU × 15 ÷ 86,400 × 3 | ≈ 78,000 RPS |
| **Total peak** | | **≈ 1.3 lakh RPS → design for 2 lakh (200k) RPS** |
| Writes (≈ 10 % of calls) | | ≈ 20,000 writes/s peak |
| OTP/approval requests | 6 B × 2.5 ÷ 365 | ≈ 4.1 crore/day; peak ≈ 3,400/s |
| SMS actually sent (if 60 % approve in-app via push) | | ≈ 1.6 crore SMS/day |
| Audit events | 6 B × 25 | **150 billion/year**; peak ≈ 34,000/s |
| Structured clinical data | 6 B × 12 KB | ≈ 72 TB/year (before replication) |
| Audit data (raw) | 150 B × 300 B | ≈ 45 TB/year raw (≈ 5–10 TB compressed in a columnar store) |
| Documents | 6 B × 0.6 × 500 KB | **≈ 1.8 PB/year** |
| Patient master data | 1.5 B × 2 KB | ≈ 3 TB |
| ID directory (Health ID → cell) | 1.5 B × ~100 B | ≈ 150 GB (fits in memory across a small cluster) |

**What the numbers tell us:**
- 2 lakh RPS is large but **not exotic**: big Indian consumer apps run at this level. The hard part is not raw throughput. It is **consent checks on every read**, **strong consistency for revocation** and **150 billion audit rows a year**.
- Documents dominate storage (petabytes) → object storage with tiering, never the database.
- Patient master + directory are small enough to replicate everywhere.
- Writes (~20k/s) are too many for one PostgreSQL primary → **sharding is required at national scale**, not at pilot scale.

### 2.3 Pilot scale (10,000 people)

| Quantity | Result |
|---|---|
| Events per year | 40,000 (~110 per day) |
| Peak RPS | **< 10 RPS** |
| Structured data | < 1 GB/year |
| Documents | ~12 GB/year |
| Audit rows | ~10 lakh (1 M)/year |
| SMS | ~250/day |

A single small server and a managed PostgreSQL handle this with > 100× headroom. **Building microservices, Kafka or Kubernetes for the pilot would be over-engineering**: more cost, more failure points, slower development, and a solo builder can't operate it.

### 2.4 ID space check

- Health ID: 13 random digits (first 1–9) → 9 × 10¹² possible IDs. At 1.5 B people, occupancy = **0.017 %**, so a random new ID collides with an existing one about 1 time in 6,000. One retry fixes it; the unique index is the final guard. The 14th digit is the Verhoeff check.
- Doctor ID: 9 random digits with first digit 1–5 → 5 × 10⁸ IDs for ~14 lakh doctors in India. Ample.
- Org ID: 7 random digits per type → 10⁷ per type; India has ~10 lakh pharmacies and fewer hospitals/labs. Fine; widen if needed (IDs are stored as strings).

---

## 3. The core idea: partition by patient

Almost every request is about **one patient**: "show Ananya's summary", "add a prescription for Ananya", "does Dr. Farhan have a grant for Ananya?". So:

> **`patient_id` is the partition (shard) key for every clinical table, every grant and every audit row about a patient.**

Consequences:
- A patient's full record, consent grants and access log live **on the same shard**. The consent check and the data read are one local query, with no cross-network joins.
- A shard can be any size; we add shards as people grow. Each patient's data is small (a few MB of rows), so rebalancing moves many small patients, never one giant one.
- Queries that are **not** about one patient (a hospital's OPD queue, a lab's worklist, an admin review queue) are served from **separate org-keyed read models**, built from events (CQRS). They hold only what the list screen needs (name, token, status), not clinical data.

This one decision is what makes 150 crore possible. It's also cheap to adopt on day one: always include `patient_id` in clinical tables and queries, even when there is only one database.

---

## 4. Growth stages

Don't build stage 4 on day one. Build stage 1 **with stage-4 rules** (§13), and move to the next stage only when a trigger fires.

| | **Stage 1 — Pilot** | **Stage 2 — City / State** | **Stage 3 — Multi-state** | **Stage 4 — National** |
|---|---|---|---|---|
| People | 10k → 1 lakh | 1 lakh → 1 crore | 1 crore → 20 crore | 20 crore → 150 crore+ |
| Organisations | ~50 | ~5,000 | ~1 lakh | ~15 lakh |
| Peak RPS | < 50 | ~1,500 | ~20,000 | ~2,00,000 |
| App shape | **Modular monolith** (1 deployable, 8 modules) | Monolith + separate workers | Services split along module lines | **Cells**: N identical copies of the stack, each owning a slice of patients |
| Database | 1 managed PostgreSQL (+ PITR) | Primary + 2 read replicas, PgBouncer | Distributed PostgreSQL (Citus) sharded by `patient_id` | Citus (or YugabyteDB) **per cell**, + global directory |
| Cache | none / in-process | Redis (rate limits, sessions, grant cache) | Redis cluster | Redis cluster per cell + global |
| Events | Outbox table + DB-backed job queue | Outbox → BullMQ/SQS | Outbox → **Kafka** | Kafka per cell + global topics |
| Audit | Same DB, insert-only table | Separate audit DB | Kafka → ClickHouse + object storage (WORM) | Same, per cell, plus a national lake |
| Files | Supabase Storage / S3 | S3 + lifecycle tiers | S3 + CDN (signed) + async virus scan | Same, per cell bucket |
| Search | SQL | SQL + trigram | OpenSearch (orgs, doctors, catalogues) | Same |
| Regions | 1 (Mumbai) | 1, multi-AZ | 2 India regions (Mumbai + Hyderabad), warm standby | 2 regions **active-active**, cells pinned to a home region |
| Runtime | 1–2 containers (Render / Railway / ECS) | ECS / autoscaled containers | Kubernetes (EKS) | Kubernetes per cell |
| Team | 1–2 | 5–10 | 30–60 | 200+ (platform + per-domain teams) |

### 4.1 Triggers to move up (measure, don't guess)

| Move | Trigger (sustained for 2 weeks) |
|---|---|
| 1 → 2 | DB CPU > 60 % at peak, or p95 read latency > 300 ms, or > 1 lakh people, or a second state/city onboarding |
| 2 → 3 | Primary write throughput > 50 % of the instance's tested capacity, or DB > 2 TB, or the replica lag pushes timeline staleness > 5 s, or > 1 crore people |
| 3 → 4 | A single Citus cluster > 30 nodes, or a failure that took down more than one state, or > 20 crore people |

Each move keeps the **same API contract** (`/api/v1/...`). Clients never notice.

---

## 5. Stage 1 architecture (10,000 people)

![Stage 1](../assets/diagrams/stage1-pilot.png)

```
Phones / desktops ── HTTPS ──► CDN (Vercel) ──► React SPA (static)
                                     │
                                     └─ /api ──► API (Node + Express, 2 containers, Mumbai)
                                                   │  modules: identity · orgs · cards · consent
                                                   │           records · documents · notify · audit · claims
                                                   ├──► PostgreSQL (managed, Mumbai, daily backup + PITR)
                                                   │      ├ app tables (database.md)
                                                   │      ├ outbox (events)
                                                   │      ├ jobs (pg-boss queue)
                                                   │      └ audit_logs (insert-only)
                                                   ├──► Object storage (private buckets, signed URLs)
                                                   ├──► SMS provider (DLT) / push (FCM)
                                                   └──► Worker process (same codebase): jobs from queue
                                                          (send SMS, generate card PDF, virus scan, expire grants)
```

### 5.1 Components

| Component | Choice | Notes |
|---|---|---|
| Frontend | React + TS SPA on Vercel CDN | One app, 8 panels, lazy-loaded per panel |
| API | **Modular monolith**: Node 20+ / Express / TypeScript | Each module = folder with its own routes, service, repository; modules talk via interfaces + events, never each other's tables |
| DB | PostgreSQL (Supabase or AWS RDS, `ap-south-1` Mumbai) | One database, schemas per module (`identity.*`, `clinical.*`, `consent.*`, `audit.*`) |
| Queue | `pg-boss` (jobs stored in Postgres) | No extra infrastructure; swap for SQS/Kafka later behind the same interface |
| Files | S3-compatible storage | Direct browser upload with presigned URL; API stores metadata |
| Notifications | SMS (DLT-registered templates), FCM push to the patient PWA | Push approval preferred over SMS (cheaper, faster) |
| Auth | JWT (15 min) + rotating refresh cookie | Stateless API → horizontal scaling is free |
| Observability | Structured JSON logs (no PHI), Sentry, uptime check | |

### 5.2 Why a modular monolith first

- One deploy, one database transaction for "sign consultation" (note + Rx + lab order + audit + outbox).
- Module boundaries = the future service boundaries. When stage 3 arrives, a module is lifted out with its tables; nothing else changes because nobody else touched its tables.
- A solo builder can run it, debug it and explain it.

### 5.3 Stage-1 cost (order of magnitude)

| Item | ₹/month (approx.) |
|---|---|
| 2 small API containers + 1 worker | 2,000 – 5,000 |
| Managed Postgres (small, with PITR) | 2,000 – 8,000 (free tiers exist for demos) |
| Object storage + bandwidth (< 50 GB) | < 500 |
| SMS (~250/day) | 1,000 – 2,000 |
| Domain, monitoring free tiers | < 500 |
| **Total** | **≈ ₹5,000 – 16,000** |

Prices change; treat these as order-of-magnitude.

---

## 6. National architecture (150 crore people)

![National](../assets/diagrams/national-cells.png)

### 6.1 Cell-based architecture

A **cell** is a complete, independent copy of the patient-facing stack (API services, database cluster, cache, event bus, storage bucket) that owns a fixed slice of patients.

| Decision | Value | Reason |
|---|---|---|
| Patients per cell | ~5 crore (50 M) | Keeps each cell at ~6–7k RPS peak and ~3 TB/year of structured data: comfortably within one Citus cluster |
| Number of cells | 30 for 150 crore + ~10 % spare → **32–40** | Add cells as population grows; never grow a cell beyond its tested limit |
| Assignment | `cell = directory[health_id]`; new patients assigned by **weighted hashing** to cells with spare capacity | Even load; not tied to state, so moving cities never moves data |
| Blast radius | A cell failure affects ≤ 1/30 of patients; the others keep running | No single "national outage" |
| Regions | Each cell has a **home region** (Mumbai `ap-south-1` or Hyderabad `ap-south-2`) and a warm replica in the other | Both regions are in India (residency); half the cells live in each |

### 6.2 Global layer vs cell layer

**Global (small, replicated, read-heavy):**

| Service | Data | Size | Store |
|---|---|---|---|
| Edge: CDN + WAF + API gateway | — | — | Rate limits, bot protection, TLS, routing |
| **Directory service** | `health_id → {patient_id, cell}`, `token_hash → {patient_id, cell}`, `mobile → [patient_ids]` | ~150–300 GB | Strongly consistent KV (DynamoDB global tables / ScyllaDB / YugabyteDB), cached in Redis |
| Identity & auth | users, credentials, sessions, roles | ~2 B users | Sharded by `user_id` |
| Registry | organisations (~15 lakh), doctors (~14 lakh), affiliations, staff | small | Postgres (single cluster + replicas) |
| Onboarding & verification | applications, KYC documents | large but cold | Postgres + object storage |
| Notification gateway | SMS/push dispatch, provider failover, DLT templates | stateless + queue | Kafka + workers |
| Audit lake | all audit events | 150 B rows/yr | Kafka → ClickHouse (hot, 13 months) → object storage with **Object Lock (WORM)** (cold, 10+ years) |
| Analytics | de-identified aggregates only | | Separate warehouse; no PHI |
| Interop gateway (future) | FHIR R4, ABDM HIE-CM | | Separate service; translates, never stores |

**Cell (identical × N):**

| Service | Responsibility |
|---|---|
| Cards service | Resolve token (hot path), block, replace |
| **Consent service** | Access requests, OTP verify, grants, revoke, break-glass; the grant cache owner |
| Records service | Encounters, notes, diagnoses, vitals, prescriptions, admissions; append-only + amendments |
| Labs service | Orders, samples, reports, results |
| Dispensing service | Pharmacy view + dispensations |
| Claims-share service | Patient → insurer shares; insurer item reads |
| Documents service | Presigned upload/download, scan pipeline, metadata |
| Org read-models | OPD queues, lab worklists, pharmacy history: **org-keyed** projections built from events |
| Cell DB | Citus cluster: coordinator + 8–16 workers, each with a synchronous standby; shard key `patient_id` |
| Cell cache | Redis cluster: card-token cache, grant cache, rate limits |
| Cell event bus | Kafka cluster: outbox relay → topics (`records.*`, `consent.*`, `cards.*`, `audit.*`) |

### 6.3 Cross-cell traffic

A hospital (registered in the global registry) treats patients from many cells. Rule: **writes go to the patient's cell**, and the hospital's queue/worklist is a **projection** in a global org-read-model store fed by events from all cells.

```
Doctor @ Nandi Care ──► gateway ──► directory: Ananya → cell 07
                                     └──► cell 07 records service (write prescription)
                                            └─ event rx.created ──► Kafka(cell 07)
                                                   ├─► pharmacy projection (global org-read-model)
                                                   ├─► patient notification
                                                   └─► audit lake
```

---

## 7. Hot paths and latency budgets (stage 4)

### 7.1 Card scan → identity (target p95 < 300 ms server)

| Step | Budget |
|---|---|
| Edge (TLS, WAF, rate limit) | 20 ms |
| Gateway auth (JWT verify, local key) | 5 ms |
| Directory lookup `token_hash → cell` (Redis hit 99 %+) | 5 ms (miss: 20 ms) |
| Cell cards service: token cache (status + patient_id) | 5 ms |
| Read identity row (local shard, PK lookup) | 10 ms |
| Audit event (async, outbox) | 2 ms |
| Network between tiers | 30 ms |
| **Total (typical)** | **≈ 80 ms**, p95 well under 300 ms |

**Block must win over cache:** the block transaction updates the DB, then publishes `card.blocked`. Every cards-service instance subscribes and evicts the token. Cache TTL is 60 s as a safety net, and the resolve path re-checks the DB for any token whose cache entry is older than 10 s. Effective worst case ≈ 2 s.

### 7.2 Consent (OTP) — target OTP delivered < 5 s p95

1. `POST access/request` → consent service writes `access_requests` (patient's shard) + outbox in one transaction → 201 in < 150 ms.
2. Outbox relay → `notify.otp` topic → notification gateway → push (if the app is active) **and** SMS (DLT template) via primary provider; failover to a second provider if no delivery receipt in 3 s.
3. `POST access/verify` → compare hash, attempts++, create grant, publish `grant.created` → < 200 ms.

### 7.3 Record read with consent check (target p95 < 400 ms)

```
API pod (records) ── 1) grant check ──► Redis grant cache key: grant:{grantee}:{patient}
                                         hit → {scopes, expiresAt, version}
                                         miss → read access_grants on the patient's shard (same shard as data)
                  ── 2) data read   ──► same shard, index on (patient_id, recorded_at desc)
                  ── 3) audit       ──► outbox (async)
```

**Revocation consistency:** grants carry a `version`. Revoke = DB update (version++) + publish `grant.revoked` → all pods evict. Writes **always** re-check the grant in the DB inside the write transaction (never trust cache for writes). Reads trust the cache for ≤ 2 s. This is how "revoke is effective in ≤ 2 s" is met without a DB hit on every read.

### 7.4 Sign consultation (write, p95 < 600 ms)
One transaction on the patient's shard: grant re-check → encounter + note + diagnoses + Rx + lab order + outbox rows. Everything for one patient is on one shard, so it's a **single-shard ACID transaction**, with no distributed transaction needed. This is the payoff of §3.

---

## 8. Data layer

### 8.1 Database choice by stage
- **PostgreSQL** throughout: relational integrity, constraints, transactions, JSONB, mature tooling.
- **Citus** (distributed PostgreSQL) from stage 3: tables distributed by `patient_id`; small reference tables (drug formulary, test catalogue, enums) replicated to all nodes; still SQL. Alternative: **YugabyteDB** (Postgres-compatible, distributed by design). Choose by benchmark at stage 3.
- ORM note: Prisma is fine for stages 1–2; for sharded queries we move hot paths to a query builder (Kysely/Drizzle) or SQL, keeping Prisma for admin/back-office modules.

### 8.2 Keys and IDs
- Internal IDs: **UUIDv7** (time-ordered → index-friendly inserts, sortable, unique without coordination).
- Distributed tables have composite primary keys `(patient_id, id)` so the shard key is always part of the key.
- Human IDs (Health ID etc.) are generated by a stateless ID service (CSPRNG + Verhoeff + pattern filter) and **claimed** by inserting into the directory with a uniqueness condition; on conflict, regenerate.

### 8.3 Partitioning within a shard
- `audit_logs` (stages 1–2) and `lab_results`, `vitals`: PostgreSQL native **range partitioning by month**, so old partitions detach to cold storage cheaply.

### 8.4 Caching

| Cache | Key | TTL | Invalidation |
|---|---|---|---|
| Card token | `tok:{hash}` → status, patient_id, cell | 60 s | `card.*` events |
| Grant | `grant:{grantee}:{patient}` → scopes, expiry, version | min(60 s, expiry) | `grant.*` events |
| Patient summary | `sum:{patient}:{record_version}` | 10 min | key includes version → new writes create a new key automatically |
| Directory | `hid:{health_id}` | 24 h | on merge/move only (rare) |
| Org/doctor registry | by id | 1 h | registry events |
| Static SPA | CDN | immutable, content-hashed | deploy |

Never cache: OTPs (Redis with 5-min TTL **is** their store, hashed), full documents (signed URLs instead).

### 8.5 Storage tiers for documents (1.8 PB/year)
- Upload → `hot` bucket (S3 Standard) → after 90 days → Infrequent Access → after 2 years → Glacier Instant Retrieval (still readable in ms, cheaper).
- Images re-encoded and compressed on upload; PDFs linearised.
- De-duplication by `sha256` per patient.
- Encryption: SSE-KMS with per-cell keys.
- Rough storage price for scale awareness: object storage standard tier is around US$0.02–0.025 per GB-month, so one year's 1.8 PB in the hot tier would cost on the order of US$40–45k/month. Tiering cuts this several times. Check current pricing when planning.

### 8.6 Search
- **No national name search of patients.** Patients are found only by Health ID, card token or mobile (provider + rate limits). This is both a privacy rule and a scaling simplification.
- OpenSearch for: organisation/doctor directory, drug formulary, test catalogue, ICD-10, admin back-office.

### 8.7 Consistency model summary

| Operation | Consistency |
|---|---|
| Grant create/revoke, card block, dispense (qty) | **Strong** (primary, transactional) |
| Clinical writes | Strong within the patient's shard |
| Patient timeline / summary reads | Read-your-writes for the author; ≤ 5 s staleness for others (replica/cache) |
| Org queues / worklists (projections) | Eventual, ≤ 5 s |
| Audit lake, analytics | Eventual, ≤ 1 min |

---

## 9. Events, audit and notifications

### 9.1 Transactional outbox (from day one)
Every write transaction also inserts its domain events into an `outbox` table. A relay process publishes them (stage 1: to `pg-boss`; stage 3+: to Kafka) and marks them sent. This guarantees **no lost events and no events for rolled-back writes**, without distributed transactions.

### 9.2 Kafka topics (stage 3+)
`cards.v1`, `consent.v1`, `records.v1`, `labs.v1`, `dispense.v1`, `claims.v1`, `audit.v1`, `notify.v1`. Partition key = `patient_id` (ordering per patient). Retention 7 days; consumers are idempotent (event id).

### 9.3 Audit pipeline (150 B events/year)
```
service → outbox → Kafka audit.v1 ─┬─► ClickHouse (hot, 13 months): admin explorer, patient access log, anomaly detection
                                   └─► Object storage, Parquet, Object Lock WORM (10+ years)
```
- **Tamper evidence:** per-patient hash chain: each audit entry stores `hash(prev_hash + entry)`; daily root hashes are published to a separate append-only store. Any deleted or edited entry breaks the chain.
- **Patient access log** reads from ClickHouse by `patient_id` (sorted key), with sub-second results.
- **Anomaly detection** (stream job): staff reading many patients without encounters, break-glass spikes, token-scan bursts → admin alerts.

### 9.4 Notifications (≈ 4 crore OTP requests/day nationally)
- Prefer **push approval** in the patient app (free, instant); SMS only when the app isn't installed/active or for OTP-by-voice to the provider.
- Two or more DLT-registered SMS providers, health-checked; route by delivery rate and cost.
- Per-patient and per-org rate limits enforced at the consent service, not only at the gateway.
- Cost lever: every 10 % shift from SMS to push saves ~40 lakh SMS/day at national scale.

---

## 10. Reliability

### 10.1 SLOs and error budgets

| SLI | SLO (stage 4) | Error budget / 30 days |
|---|---|---|
| Scan → identity success, < 300 ms | 99.95 % | ~22 min |
| Consent verify success | 99.95 % | ~22 min |
| Record read success, < 400 ms | 99.9 % | ~43 min |
| Write success | 99.9 % | ~43 min |
| OTP delivered < 10 s | 99 % | |

Burn-rate alerts (fast: 2 % budget in 1 h; slow: 10 % in 3 days).

### 10.2 Failure modes and responses

| Failure | Impact | Response |
|---|---|---|
| One API pod dies | none | Load balancer health checks; stateless pods |
| Redis cache down | Slower; more DB reads | Fall back to DB; **fail closed** for rate limits on OTP/scan |
| One cell DB worker down | That shard's patients briefly read-only | Synchronous standby promotes (< 30 s) |
| Whole cell down | ≤ 1/30 of patients affected | Promote warm replica in the other region (RTO ≤ 15 min); other cells unaffected |
| A full region down | Cells homed there fail over | Each cell's replica in the other region is promoted; the global directory is multi-region |
| SMS provider outage | OTP delays | Failover provider; push approval; provider-side "patient approves in app" |
| Kafka lag | Queues/timelines stale | Writes still succeed (outbox buffers); lag alert; consumers autoscale |
| Directory unavailable | Can't route by Health ID | Multi-region strongly consistent store + local read cache (24 h TTL) keeps 99 %+ lookups working |
| Bad deploy | Errors spike | Canary per cell (1 cell → 10 % → all), automatic rollback on SLO burn |
| Hospital internet down | Can't reach HealthCard | V3: offline identity cache on the hospital device (encrypted, card-token → identity only) + queued writes signed by the doctor, synced later; clinical history still requires online consent |

### 10.3 Disaster recovery

| Stage | RPO | RTO | How |
|---|---|---|---|
| 1 | ≤ 24 h (daily) / minutes with PITR | ≤ 4 h | Managed backups + point-in-time recovery; restore drill quarterly |
| 2 | ≤ 5 min | ≤ 1 h | Multi-AZ primary + replicas; PITR |
| 3 | ≤ 1 min | ≤ 30 min | Cross-region async replica (Hyderabad) |
| 4 | ≤ 1 min (≈ 0 for consent/cards via sync standby in-region) | ≤ 15 min per cell | Per-cell warm replica in the other region; game days |

### 10.4 Graceful degradation (most important features last to fail)
1. Public emergency view (blood group, emergency contact): served from the token cache + a read replica. Works even if writes are down.
2. Scan + consent.
3. Record reads.
4. Record writes (if down: the doctor's draft is kept and auto-submitted when back).
5. Non-critical: AI summary, analytics, trends, exports. Switched off first under load (feature flags).

---

## 11. Security at scale

| Layer | Control |
|---|---|
| Edge | WAF, DDoS protection, bot detection, geo-allow India for provider APIs, per-IP/user/org rate limits |
| Identity | Staff: password + OTP/TOTP; admins: hardware keys; patients: OTP + device binding for the app |
| Service-to-service | mTLS (service mesh), short-lived workload identities, no shared secrets |
| Data | TLS 1.2+; encryption at rest (KMS, per-cell keys); **field-level encryption** for sensitive notes (mental health, reproductive health) with separate keys; tokens peppered (pepper in HSM/KMS) |
| Access | Role check + grant check in every service (not only at the gateway); admin tools cannot read clinical tables |
| Secrets | Secrets manager; rotation; nothing in repos |
| Audit | Immutable, hash-chained, WORM-archived; patient-visible |
| Supply chain | Dependency scanning, signed container images, SBOM |
| People | Least privilege, break-glass for engineers too (logged, time-boxed), no production data in non-prod |
| Compliance | DPDP Act: consent artefacts, purpose limitation, grievance officer, breach notification process; data stays in India; regular third-party pen-tests |

---

## 12. Observability, testing, cost

### 12.1 Observability
- **OpenTelemetry** traces across gateway → directory → cell services (trace id in every log line).
- Metrics (Prometheus/Grafana): RED per endpoint, cache hit ratio, grant-check latency, outbox lag, Kafka lag, SMS delivery rate, per-cell saturation.
- Logs: structured JSON, **PHI-scrubbed at the logger** (allow-list of fields).
- Dashboards per cell + national roll-up; on-call runbooks per alert.

### 12.2 Load and resilience testing
- **k6** scenarios mirroring real traffic: OPD morning peak (scan → consent → read → write), patient app browse, lab result burst, pharmacy rush.
- Before each stage move: test at **3× the next stage's projected peak** on a staging cell with synthetic data (never real data).
- Chaos drills: kill a DB worker, a cache node, a Kafka broker, a whole cell (game days quarterly).

### 12.3 Cost model (how to think about it)
- Unit cost = (infra + SMS + support) ÷ active people. Target: national infra cost per person per year in **paise**. The cell design gives linear cost: each new cell of 5 crore people costs roughly the same as the last.
- Biggest levers: SMS → push; document tiering and compression; reserved/committed compute for baseline load with autoscaling for peaks; turning off non-critical features under load.

---

## 13. Day-one rules (so we never rewrite)

These cost almost nothing at 10,000 people and save the project at 10 crore:

1. **`patient_id` on every clinical, consent and audit row**, and in every query's `WHERE`. No query fetches clinical rows for many patients at once (except via org read-models).
2. **No cross-module table access.** Modules call each other's service interfaces or react to events.
3. **Transactional outbox** for every event from the first release.
4. **UUIDv7** internal IDs; composite keys `(patient_id, id)` on clinical tables.
5. **Stateless API.** No in-memory session; any pod can serve any request.
6. **Idempotency keys** on all POSTs that create things (sign consultation, dispense, issue card), so retries never duplicate.
7. **Files never in the database**; only metadata + storage key.
8. **Audit through an interface** (`audit.record(event)`), so the backend can move from a table to Kafka without touching callers.
9. **Configurable limits** (rate limits, TTLs, durations) in config, not code.
10. **API versioning** (`/api/v1`) and backward-compatible changes only.
11. **Feature flags** for anything non-critical, so it can be switched off under load.
12. **Synthetic data only** outside production; a seed generator that can create 1 crore realistic fake patients for load tests.

---

## 14. Trade-offs and alternatives (viva questions)

| Question | Decision | Why not the alternative |
|---|---|---|
| SQL or NoSQL? | **SQL (PostgreSQL → Citus)** | Health data is relational and needs transactions (sign consultation = 6 tables atomically) and constraints. Pure NoSQL (e.g. MongoDB/DynamoDB for everything) pushes integrity into application code. We use NoSQL-style KV only for the directory, where it fits. |
| Microservices from day one? | **No: modular monolith → services at stage 3** | 10k people = < 10 RPS. Microservices would add network failures, deployment complexity and cost with no benefit. Module boundaries keep the future split cheap. |
| Shard by state/region? | **No: by `patient_id` hash, via directory** | People move; states differ 50× in population (hot shards). The hash gives even load; the directory allows moving a patient if ever needed. |
| One national database? | **No: cells** | A single cluster at 2 lakh RPS and 100+ TB/yr is possible but risky: one bad migration or failure = national outage. Cells cap the blast radius. |
| Embed cell number in the Health ID? | **No** | It would make the ID depend on infrastructure; rebalancing would change people's IDs. The directory lookup costs ~5 ms. |
| Strong or eventual consistency? | **Strong for consent/cards/dispense; eventual for views** | CAP: under a partition we choose consistency for consent (refuse rather than leak) and availability for read-only emergency info. |
| Microservice language? | TypeScript throughout; hot paths (token resolve, grant check) may be rewritten in Go at stage 4 if profiling demands | Shared Zod schemas and one language matter more until the scale proves otherwise |
| Blockchain for audit? | **No: hash-chained append-only log + WORM storage** | Same tamper evidence, a fraction of the cost and complexity, and no public ledger of health activity. |
| Integrate with ABDM? | Planned interop gateway (FHIR R4, HIE-CM) | HealthCard can act as a provider/PHR-side system; integration is an adapter, not a redesign. Requires registration and compliance with ABDM's current specifications. |

---

## 15. Glossary

| Term | Meaning |
|---|---|
| Cell | An independent copy of the stack owning a slice of patients |
| Directory | Global lookup from Health ID / card token / mobile to patient and cell |
| Shard | A horizontal partition of a table, here by `patient_id` |
| CQRS / read model | Separate, query-optimised copies of data built from events (e.g. a hospital's OPD queue) |
| Outbox | Table where events are written in the same transaction as the data, then published |
| PITR | Point-in-time recovery of a database |
| RPO / RTO | Max data loss / max downtime after a disaster |
| SLO / SLI | Reliability target / the measurement behind it |
| WORM | Write once, read many: storage that can't be modified or deleted for a retention period |
| DLT | India's SMS template registration system (TRAI), required for transactional SMS |
