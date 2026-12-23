# DevGuard — Project Explained

*A plain-language guide to what this project is, how it is architectured, and why every file lives in the folder it does.*

---

## 1. What this project is

**DevGuard** is a university software-engineering project (team of 4, semester project): a platform that analyses **Docker images for known vulnerabilities** and enriches the raw scanner output with **AI-generated explanations**.

Core idea (the project's golden rule):

> **The scanner detects, the AI explains.** The LLM never invents vulnerabilities — it only explains, rates the impact of, and recommends fixes for findings that a real scanner produced.

Typical flow:

1. A user submits a Docker image / scan ID.
2. A scanner (Clair, in production; a mock here) finds CVEs.
3. The `analysis` module picks up the result, fetches CVE context from NVD, and runs a **RAG pipeline** (Retrieval-Augmented Generation) through **Spring AI** (backed by Groq Cloud LLM) to produce: *explanation*, *impact*, *recommendation*.
4. Results are persisted, a structured report is served over REST, and a **PDF** is generated for download.

Two technologies sets are imposed by the supervisor: **Spring Boot / JPA / REST / gRPC / Kafka / Logback / Resilience4j** and the **Pyramid architecture** (a hexagonal/ports-and-adapters style architecture with strict module and layer rules).

---

## 2. The architecture in one picture

The codebase follows **Pyramid** (per the supervisor's white paper): business modules, each with its own layers, each layer depending only on the *interface* of the layer directly below it, and all concrete wiring isolated in a single `app` artifact.

```
            ┌─────────────────────────────────────────────┐
            │  app  (assembly: picks which adapters run)  │  ← only place concrete classes meet
            └─────────────────────────────────────────────┘
                          │ depends on interfaces only
   ┌──────────────┬───────┴────────┬───────────────┐
   │   ws-rest    │  ws-messaging  │   ws-grpc     │  ← exposure layer (HTTP, Kafka in, gRPC)
   └──────┬───────┴───────┬────────┴───────┬───────┘
          │               │                │   rule: ws-* → service-api ONLY
   ┌──────┴───────────────┴────────────────┴───────┐
   │                 service-api                    │  ← the published facade + DTOs
   └──────────────────────┬────────────────────────┘
                          │ implemented by
   ┌──────────────────────┴────────────────────────┐
   │                 service-impl                   │  ← business logic (RAG orchestration, status)
   └──────────────────────┬────────────────────────┘
                          │ depends on interfaces only
   ┌──────────────────────┴────────────────────────┐
   │                   dal-api                      │  ← ports (interfaces) to outside world
   └──────────────────────┬────────────────────────┘
                          │ implemented by adapters
   ┌──────┬───────┬───────┬───────┬────────┬───────┐
   │jpa   │http   │ai     │cache  │pdf     │messaging│  ← adapters (JPA, NVD, Spring AI, Caffeine, OpenPDF, Kafka)
   └──────┴───────┴───────┴───────┴────────┴───────┘
                          │
   ┌──────────────────────┴────────────────────────┐
   │                    infra                       │  ← entities, enums, value objects (depends on nothing)
   └───────────────────────────────────────────────┘
```

**Dependency rules enforced by build (ArchUnit tests in `app`):**

| Rule | Why |
|---|---|
| `ws-*` → `service-api` only | Exposure layer never touches business logic or data directly |
| `service-impl` → `dal-api` only, never concrete adapters | Business logic is portable; swap JPA→Mongo, NVD→mock, Groq→OpenAI without touching it |
| Spring AI only inside `dal-ai`, Kafka only in `dal-*`/`ws-messaging`, Caffeine only in `dal-cache` | Infrastructure libraries are confined to their adapter — no leaks upward |
| Nothing depends on `app` | Assembly sits at the top of the dependency graph |
| `infra`, `service-api`, `dal-api` depend on nothing internal | These are the pure contracts |

This is verified by `PyramidBoundaryTest` — **the build fails if a boundary is violated**.

---

## 3. Top-level repository layout

```
projet semestriel TBS/
├── analysis/                 ← the backend: the Pyramid "analysis" module (Java 17, Spring Boot 3.3.5, Maven)
├── frontend/                 ← the web UI (React 18 + TypeScript + Vite)
├── reports/                  ← generated PDF reports (runtime output)
├── .env / analysis/.env      ← API keys (Groq LLM key) — secrets, not code
├── DevGuard___Cahier_des_charges.md                    ← main spec (French): requirements, architecture, acceptance criteria
├── DevGuard___Cahier_des_charges_du_module_IA_...md    ← sub-spec for the AI/PDF module (this code)
├── CLAIR_CONTRACT.md         ← the Java contract the `scan` team must implement (ScanFacadePort)
├── COMMANDES.md              ← how to build/run everything (backend, frontend, tests)
├── .idea/                    ← IntelliJ project metadata (IDE-generated, not part of the design)
└── .github/modernize/        ← Java-upgrade hook scripts (tooling)
```

### Why is `analysis/` a separate top-level folder?
It is **one business module** of a larger system. The spec plans a second module, `scan` (image submission + Clair scanning), which will be a sibling folder with the same internal Pyramid anatomy. Keeping `analysis/` self-contained with its own parent `pom.xml` means it can be built, tested, and even deployed as its own process (the M/P deployment model in the spec).

### Why `frontend/` separate from `analysis/`?
Different technology stack (Node/React vs Java/Maven) and different lifecycle. The Vite dev server proxies `/api` → `localhost:8080` so the browser only ever talks to one origin.

### Why a root `.env` and `analysis/.env`?
The LLM API key must not be hardcoded. `DotEnvEnvironmentPostProcessor` loads `.env` files into Spring's environment at startup. **Never commit real keys.**

---

## 4. The `analysis/` module — every subfolder explained

`analysis/pom.xml` is the **Maven parent**: it declares all submodules, pins versions (Spring AI, Resilience4j, Caffeine, OpenPDF, Kafka) in `dependencyManagement`, and sets Java 17.

Here is each submodule, **why it exists as its own folder** (Maven module = a physical dependency boundary, not just a package):

### 4.1 `infra/` — domain model, depends on nothing

| File | Why it's here |
|---|---|
| `entity/ReportEntity.java` | JPA entity: one analysis report per scan (status, PDF status/path, error). It's the durable record of the whole analysis. |
| `entity/VulnerabilityAnalysis.java` | JPA entity: one AI analysis per finding (explanation, impact, recommendation, sources, flags). |
| `entity/FindingRef.java` | Embedded value object: a **reference** to a scanner finding (CVE, package, versions, severity). Key point: `analysis` stores only a *copy/reference* of the finding — it never reads the `scan` module's database. |
| `entity/ScanRef.java` | Embedded value object: snapshot of scan metadata (image, scanner version, date) — again a reference, not a foreign key into another module's DB. |
| `entity/SourceCitation.java` | Value object: a cited source (NVD URL, reference) — needed for **traceability** of AI output. |
| `enums/AnalysisStatus.java` | `PENDING / IN_PROGRESS / COMPLETED / PARTIAL / FAILED` — the report lifecycle. |
| `enums/PdfStatus.java` | `NOT_GENERATED / GENERATING / READY / FAILED` — PDF is async, so it needs its own state. |
| `enums/Severity.java` | `CRITICAL / HIGH / MEDIUM / LOW / UNKNOWN` with parsing/normalization logic. |
| `test/.../SeverityTest.java` | Unit test for severity parsing (belongs next to the code it tests). |

**Why its own folder:** Pyramid says `infra` must be the bottom layer with **zero dependencies** (no Spring, no JPA-adapters, no web). Every other layer can depend on it. Making it a separate Maven module makes that rule *compile-enforceable* — if someone adds a dependency to `infra`, it shows up in its `pom.xml`.

### 4.2 `dal-api/` — the ports (interfaces to the outside world)

| File | Why it's here |
|---|---|
| `AnalysisRepository.java` | Port: persist/read reports + analyses. Implemented by `dal-jpa`. |
| `ReportRepository.java` | Port: report-specific persistence (split for clarity). |
| `CveContextSource.java` | Port: fetch CVE context from an external source. Implemented by `dal-http` (NVD). |
| `CveMetadataCache.java` | Port: cache CVE metadata. Implemented by `dal-cache` (Caffeine). |
| `LlmGateway.java` | Port: call a language model. Implemented by `dal-ai` (Spring AI). |
| `KnowledgeIndex.java` | Port: index/search text for RAG. Implemented by `dal-ai` (in-memory). |
| `ReportRenderer.java` | Port: render a report to bytes (PDF). Implemented by `dal-pdf` (OpenPDF). |
| `AnalysisEventPublisher.java` | Port: publish "analysis completed" event. Implemented by `dal-messaging` (Kafka). |

**Why its own folder:** these are *interfaces only*. `service-impl` is allowed to depend on this folder but **forbidden** from depending on any `dal-*` adapter (ArchUnit-enforced). This is the Ports & Adapters hinge of the whole architecture: business logic codes against `LlmGateway`, never against `ChatClient`.

### 4.3 `dal-jpa/` — database adapter

| File | Why it's here |
|---|---|
| `JpaAnalysisAdapter.java` | Implements `AnalysisRepository` using Spring Data JPA. Translates domain entities ↔ persistence. |
| `JpaReportAdapter.java` | Implements `ReportRepository`. |
| `repo/JpaReportRepository.java`, `repo/JpaVulnerabilityAnalysisRepository.java` | Raw Spring Data `JpaRepository` interfaces — kept in a sub-package so the adapters are the only thing `service-impl`-visible code ever touches. |

**Why:** the spec requires JPA and a **module-private database** (H2 in dev, PostgreSQL later). Isolating it means the DB technology is invisible to the rest of the module.

### 4.4 `dal-http/` — external CVE source adapter

| File | Why it's here |
|---|---|
| `NvdCveContextAdapter.java` | Implements `CveContextSource` against the NVD REST API. Carries `@CircuitBreaker("nvd")` + `@Retry("nvd")` (Resilience4j) — resilience annotations live *on the adapter* because that's where the remote call happens. `@Profile("!mock")` so the mock profile can replace it. |

**Why its own folder:** the HTTP client library (`RestClient`) and the NVD API shape must not leak into business logic; also, NVD is an external dependency with its own failure mode (rate limits, downtime) deserving its own circuit breaker config.

### 4.5 `dal-ai/` — the AI adapter (Spring AI)

| File | Why it's here |
|---|---|
| `SpringAiLlmAdapter.java` | Implements `LlmGateway` via Spring AI `ChatClient` (OpenAI-compatible → Groq Cloud). Features: automatic **failover between free models on HTTP 429** (quota), per-model cooldown, `@CircuitBreaker("llm")` + `@Retry("llm")`. |
| `InMemoryKnowledgeIndex.java` | Implements `KnowledgeIndex` — simple in-memory document index for RAG passage retrieval (placeholder for a real vector store). |

**Why its own folder:** this is the single most important boundary in the project — **Spring AI may only exist in this folder** (ArchUnit rule `springAiOnlyInDalAi`). Swapping Groq for another provider, or adding a real vector DB, means changing only this module.

### 4.6 `dal-cache/` — caching adapter

| File | Why it's here |
|---|---|
| `CaffeineCveMetadataAdapter.java` | Implements `CveMetadataCache` with Caffeine (TTL + max size from `application.properties`). |
| `test/.../CaffeineCveMetadataAdapterTest.java` | Unit test for eviction/expiry behavior — testable without Spring. |

**Why:** cache-aside orchestration (cache → miss → NVD → put) lives in `service-impl` via two ports; Caffeine itself must be confined here (ArchUnit rule). Cache is explicitly *not* the source of truth — the DB is.

### 4.7 `dal-pdf/` — report rendering adapter

| File | Why it's here |
|---|---|
| `OpenPdfReportRenderer.java` | Implements `ReportRenderer` using OpenPDF; lays out scan info + vulnerability rows with a **visible separation between scanner data and AI text**. |

**Why:** PDF generation is a technical detail behind a port (the spec says "technique to be determined behind `ReportRenderer`"). Confining it keeps the PDF library out of the service layer.

### 4.8 `dal-messaging/` — event *publication* adapter

| File | Why it's here |
|---|---|
| `KafkaAnalysisEventAdapter.java` | Implements `AnalysisEventPublisher`, publishes `analysis-completed` to Kafka. `@Profile("!mock")` — in mock mode a logging bean replaces it. |

**Why publication and consumption are in *different* folders:** Pyramid forbids `dal-*` from calling business logic. Publishing is a DAL concern (write to an external system); **consuming** an event *triggers* business logic and therefore must call the facade — which `dal-*` may not do. Hence consumption lives in `ws-*` (see 4.11). This split is called out explicitly in the spec (section 6.3).

### 4.9 `service-api/` — the published facade

| File | Why it's here |
|---|---|
| `AnalysisFacade.java` | The module's public interface: `requestAnalysis` (async, idempotent), `getStatus`, `getReport`, `requestReportPdf`, `getReportPdf`. Transport-agnostic (no REST/gRPC types). |
| `dto/AnalysisStatusView.java` | Status returned to callers. |
| `dto/ReportView.java` | Full report structure (scan meta + vulnerability list). |
| `dto/VulnerabilityView` (nested) | One vulnerability: scanner fields + AI fields + `aiGenerated` / `contextSufficient` flags. |
| `dto/PdfStatusView.java`, `dto/PdfDocumentView.java` | PDF status and PDF bytes. |

**Why its own folder:** this is the *only* thing other modules (and `ws-*`, and `service-rest-cli`/`service-grpc-cli` later) are allowed to see. DTOs are separate from entities so the module never leaks its JPA schema to the outside world.

### 4.10 `service-impl/` — the business logic

| File | Why it's here |
|---|---|
| `AnalysisFacadeImpl.java` | Implements the facade. Handles: idempotency (don't re-analyze a running/completed report), async execution on a worker pool (4 daemon threads — **no AI or PDF work in the HTTP thread**), finding dedup by CVE+package, per-finding analysis with graceful degradation (a failed LLM call marks the finding, not the whole report → `PARTIAL`), final status computation, event publication, and background PDF generation writing to `reports/`. |
| `RagOrchestrator.java` | The RAG pipeline, one finding at a time: **cache-aside context fetch → index text → retrieve passages → build prompts → call `LlmGateway` → parse & validate JSON output → build source citations**. Also contains the strict system prompt ("never invent a vulnerability, answer JSON only"). |
| `ScanFacadePort.java` | Local port toward the **`scan` module's facade** (contract in `CLAIR_CONTRACT.md`). Lives here because it's a cross-module call that today is a stub — when the `scan` module lands, it becomes a dependency on *its* `service-api`. |
| `test/AnalysisFacadeImplTest.java` | Unit tests for status transitions, idempotency, partial failure. |
| `test/RagOrchestratorTest.java` | Unit tests for the RAG pipeline with fake ports (no real LLM). |

**Why its own folder:** it may depend on `service-api` + `dal-api` + `infra` and *nothing else*. The tests live here because they test this layer's logic in isolation with mocked ports.

### 4.11 `ws-rest/` — HTTP exposure

| File | Why it's here |
|---|---|
| `AnalysisRestController.java` | The user-facing REST endpoints (`POST/GET /api/analyses/{scanId}`, `GET /api/reports/{scanId}`, `POST/GET /api/reports/{scanId}/pdf`, `GET /api/scans`). Thin: delegates to the facade, maps exceptions → 404/202. Every request carries the JWT subject into `requestAnalysis`/`listScans`. |
| `ScanNotificationController.java` | `POST /api/analysis/scan-completed` — server-to-server notification from Module D. Exempted from the JWT filter, authenticated by `X-Scanner-Token` compared to `devguard.scan.token` (fail closed), `userId` from the body with `X-User-Id` as fallback. 202 once the report is stored; idempotent, so it can coexist with the legacy Kafka consumer. |
| `CorsConfig.java` | CORS policy for the Vite dev frontend. |

**Why:** the web layer only knows `service-api` (ArchUnit rule). Servlets/Spring Web are confined here. REST and gRPC are interchangeable exposures over the same facade.

### 4.12 `ws-messaging/` — event *consumption*

| File | Why it's here |
|---|---|
| `ScanCompletedConsumer.java` | **Legacy channel.** `@KafkaListener` on `scan-completed`: extracts `scanId`/`userId` from the payload and calls `AnalysisFacade.requestAnalysis(scanId, userId)`. Errors are rethrown so Kafka handles redelivery; idempotency of the facade makes redelivery safe. Kept because the cahier des charges mandates it (IA-1) — Module D now also calls `POST /api/analysis/scan-completed`, and the two channels are safe together. |

**Why it exists (and not in `dal-messaging`):** a consumer *starts business logic*, so it must call the facade — only `ws-*` and `service-impl` may do that. This is the spec's deliberate deviation from the white paper (documented in section 6.3 of the cahier des charges).

### 4.13 `ws-grpc/` — gRPC exposure

Exposes `AnalysisFacade` over gRPC (`analysis_facade.proto`, package
`devguard.analysis.v1`): a transport-agnostic mirror of `service-api`, which is
the only thing this module depends on — same rule as every other `ws-*`. Error
mapping lives here (`IllegalArgumentException` / `Optional.empty()` →
`NOT_FOUND`, anything else → `INTERNAL`).

Disabled by default (`devguard.grpc.enabled=false`, port `9091`), so REST keeps
working whether or not the gRPC server is on. Contract: `GRPC_CONTRACT.md`.

**The outbound side lives in `service-grpc-cli/`**: it holds the scan module's
`.proto` (`devguard/scan/v1/scan_facade.proto`) plus `ScanFacadeGrpcClient`
(channel, deadline, gRPC status mapping). That module depends on gRPC and
protobuf only — the proto → `ScanFacadePort` translation is done in `app`,
keeping business types out of the transport layer. (Spec §6.3 places
`service-grpc-cli` under `service-api`; the deviation is documented in
`GRPC_CONTRACT.md` §4.)

### 4.14 `app/` — the assembly (the only place concrete classes meet)

| File | Why it's here |
|---|---|
| `AnalysisApplication.java` | Spring Boot entry point. The `@ComponentScan` / `@EntityScan` / `@EnableJpaRepositories` annotations *are* the assembly: they tell Spring which adapter packages to wire. |
| `ScanFacadeConfig.java` | Provides the single `ScanFacadePort` bean and picks the transport: `devguard.scan.grpc-target` → gRPC, else `devguard.scan.base-url` → HTTP, else `MockScanFacade` (profile `mock`), else an empty stub. |
| `env/DotEnvEnvironmentPostProcessor.java` | Loads `.env` files into the Spring environment (registered via `META-INF/spring.factories`) — config concern, so it belongs at the assembly edge. |
| `mock/MockScanFacade.java` | Mock profile: simulates a Clair scan of `nginx:1.24` with **7 real CVEs** (xz-utils backdoor, Looney Tunables, regreSSHion, etc.) so the demo works without the `scan` module. |
| `mock/MockCveContextSource.java` | Mock profile: canned NVD contexts, so no external calls during tests/demo. |
| `mock/MockMessagingConfig.java` | Mock profile: replaces the Kafka publisher with a log line — no broker needed. |
| `resources/application.properties` | All configuration: H2 datasource, Kafka topics, NVD URL, Caffeine TTL, Groq LLM models + failover list, **Resilience4j circuit-breaker/retry policies per named instance (`nvd`, `llm`)**, Logback pattern with `scanId` MDC, Actuator endpoints. |
| `resources/application-mock.properties` | Mock profile overrides (excludes Kafka auto-config). |
| `resources/META-INF/spring.factories` | Registers the `.env` post-processor. |
| `test/AnalysisApplicationTest.java` | Context-load smoke test (wires every bean — catches assembly errors). |
| `test/PyramidBoundaryTest.java` | **The ArchUnit tests that enforce all architecture rules.** Lives in `app` because `app` is the only module that sees every other module's classes. |
| `reports/*.pdf` | Sample/generated PDF outputs (runtime artifacts). |

**Why mocks live in `app`:** they are *wiring choices*, not business logic. Swapping a real adapter for a mock is an assembly decision (`@Profile("mock")`), and the default profile in `application.properties` is `mock` — so the prototype runs standalone (no Clair, no NVD, no Kafka) while the LLM (Groq) stays real.

---

## 5. The `frontend/` folder

| File | Why it's here |
|---|---|
| `package.json` | React 18 + TypeScript + Vite; scripts `dev` / `build` / `preview`. |
| `vite.config.ts` | Dev server on 5173 with a **proxy `/api` → `http://localhost:8080`** so no CORS issues in dev. |
| `tsconfig.json` | TypeScript config (strict build via `tsc && vite build`). |
| `index.html` | Vite entry HTML. |
| `src/main.tsx` | React bootstrap (renders `<App />`). |
| `src/App.tsx` | The whole UI: scan-ID input → `POST /api/analyses/{id}` → **1s polling** of status with a 4-step progress indicator → report rendering with severity filters/counts → triggers PDF generation and polls until ready → download button. Shows the legend *scanner data vs `[IA]` interpretation*. |
| `src/api.ts` | Thin typed `fetch` wrappers for the 5 backend endpoints (404 → `null`). All network I/O lives here, never in components. |
| `src/types.ts` | TypeScript mirrors of the backend DTOs (`ReportView`, `VulnerabilityView`, …). Kept separate so API shape changes are visible in one file. |
| `src/index.css` | All styling (severity colors, AI-block styling, progress steps). |
| `dist/` | Production build output (generated, not source). |
| `vite-run.log` | Dev-server log (artifact). |

**Why one `App.tsx` instead of a components folder?** It's a single-screen prototype; splitting further would add structure without value. The separation that *does* matter — `api.ts` (transport) vs `types.ts` (contract) vs `App.tsx` (UI) — is already in place.

---

## 6. End-to-end data flow (what happens when you click "Lancer l'analyse")

```
Browser                ws-rest              service-impl              dal-* ports           infra / DB
  │  POST /api/analyses/scan-001
  │─────────────────────►│                         │                        │                  │
  │                      │ requestAnalysis()       │                        │                  │
  │                      │────────────────────────►│ idempotency check      │                  │
  │                      │                         │ save ReportEntity(     │                  │
  │                      │                         │   IN_PROGRESS) ────────┼─────────────────►│
  │                      │                         │ executor.submit(...)   │                  │
  │◄── 202 Accepted ─────│◄── status view ─────────│                        │                  │
  │                      │                         │                        │                  │
  │  GET /api/analyses/… (poll every 1s)           │  [worker thread]       │                  │
  │─────────────────────►│                         │ getFindings(scanId)    │                  │
  │                      │                         │─── ScanFacadePort ────►│ (mock / scan)    │
  │                      │                         │ dedup by CVE+package   │                  │
  │                      │                         │ for each finding:      │                  │
  │                      │                         │   RagOrchestrator      │                  │
  │                      │                         │    ├ get/put cache ────┼─ CveMetadataCache│
  │                      │                         │    ├ fetchContext ─────┼─ CveContextSource│
  │                      │                         │    ├ index/search ─────┼─ KnowledgeIndex  │
  │                      │                         │    └ generate ─────────┼─ LlmGateway      │
  │                      │                         │ save VulnerabilityAnal.┼─────────────────►│
  │                      │                         │ markCompleted/PARTIAL  │                  │
  │                      │                         │ publish event ─────────┼─ AnalysisEventPub│
  │◄── status COMPLETED ─│◄────────────────────────│                        │                  │
  │  GET /api/reports/…  │                         │ assemble ReportView    │                  │
  │◄── report JSON ──────│◄────────────────────────│                        │                  │
  │  POST /api/reports/…/pdf  → async generatePdf → ReportRenderer → reports/{scanId}.pdf
  │  GET  /api/reports/…/pdf  → stream bytes back
```

---

## 7. Where the "why" of each folder bottoms out

If you remember only four things:

1. **One folder = one Maven module = one enforceable boundary.** You cannot accidentally depend on the wrong layer because it would be a missing/forbidden JAR dependency, plus ArchUnit fails the build.
2. **`*-api` folders are contracts, `*-impl` / `dal-*` are interchangeable parts.** `service-api` is what the outside world sees; `dal-api` is what the business logic sees. Neither exposes concrete types.
3. **`app/` is the only place that knows which concrete parts are in use** — including mock vs real adapters (profile `mock` by default).
4. **Cross-module contact is facade-to-facade only** (`service-api` + Kafka events). No module touches another module's database — `ScanRef`/`FindingRef` are deliberately *references*, not foreign keys.

---

## 8. Quick start

See `COMMANDES.md` for the full detail. Short version:

```powershell
# Backend (port 8080, mock profile by default)
cd analysis
mvn install -DskipTests
mvn -pl app spring-boot:run

# Frontend (port 5173, proxies /api → 8080)
cd frontend
npm install
npm run dev
```

Then open http://localhost:5173, keep `scan-001`, click **Lancer l'analyse**, wait for `COMPLETED`/`PARTIAL`.

```powershell
cd analysis
mvn test        # unit tests + Spring context test + ArchUnit boundary tests
```

**Required configuration:** a Groq API key in `analysis/.env` and `analysis/app/.env` (`GROQ_API_KEY=gsk_...`). Without it the LLM calls fail and analyses come back `FAILED`/`PARTIAL`.

---

## 9. The RAG vector pipeline (added feature)

The `KnowledgeIndex` port is no longer just an in-memory placeholder: it is backed by a
**Lucene HNSW vector index** built offline from the Kaggle/HuggingFace dataset
`CVE_CWE_2025.csv` (280 694 CVE rows, 1999–2025).

```
dataset/CVE_CWE_2025.csv
        │  --rag.ingest=true  (one-shot run, RagIngestRunner → exits)
        ▼
dal-ai/VectorIndexBuilder   CSV (commons-csv) → CveChunker (1 CVE = 1 chunk,
        │                    long descriptions split on sentence boundaries)
        │                    → EmbeddingModel.embed(batch of 64)
        ▼
vectorstore/                 Lucene index: HNSW vectors (COSINE) + text + CVE field
        │  loaded lazily on first search
        ▼
dal-ai/VectorStoreKnowledgeIndex  (implements KnowledgeIndex)
        │   search() = exact-CVE TermQuery (boosted) + k-NN KnnFloatVectorQuery
        │             + in-memory overlay (NVD context indexed at runtime)
        │   graceful fallback to lexical scoring if the embedding API is down
        ▼
service-impl/RagOrchestrator      top-5 passages → user prompt → LLM
                                  passages re-cited as « Corpus CVE (RAG) »
```

Key files: `dal-ai/RagEmbeddingConfig` (OpenAI-compatible `/embeddings` endpoint, *not* Groq),
`dal-ai/CveChunker`, `dal-ai/VectorIndexBuilder`, `dal-ai/VectorStoreKnowledgeIndex`,
`app/RagIngestRunner`. Switch: `devguard.rag.store=vector|memory` in
`application.properties`. Ingestion commands and provider table: `COMMANDES.md` § RAG.
Tests: `CveChunkerTest`, `VectorIndexBuilderTest` (fake deterministic embedder — no network).

---

## 10. Current state / known gaps (honest notes)

- The **`scan` module does not exist yet** — `ScanFacadePort` is served by `MockScanFacade` (profile `mock`) or an empty stub. `CLAIR_CONTRACT.md` defines what the cybersecurity team must implement.
- **gRPC is implemented but off by default**: `service-grpc-cli` (calls the `scan` module's `ScanFacade`) and `ws-grpc` (exposes `AnalysisFacade`, port 9091) both ship a `.proto`; see `GRPC_CONTRACT.md`. It only activates when `SCAN_MODULE_GRPC_TARGET` / `GRPC_ENABLED` are set, so co-deployed setups are unaffected.
- **Kafka is optional**: profile `mock` disables it entirely; `ScanCompletedConsumer` + `KafkaAnalysisEventAdapter` only activate without the mock profile.
- `RagOrchestrator` parses the LLM's JSON output with a hand-rolled string scanner (noted in-code as "to be replaced by Jackson").
- `KnowledgeIndex` is in-memory only — no real vector store yet (spec leaves this open).
- The spec's other module (`scan`), JMeter load test (1000 users target), and auth are out of scope for this repository snapshot.
