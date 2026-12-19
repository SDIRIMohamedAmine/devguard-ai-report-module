# Reply to Module A — answers to your ten points

**From:** Module B — AI Security Advisor
**To:** Module A — Project and Analysis Management
**Re:** mount contract confirmed; JWT, 401 handling, autoload, ID mapping, scan data

---

## 1. Your ten points

### 1.1 How we consume the token

`Authorization: Bearer <token>` on **every** `/api/**` call, and on nothing else.

- **Send the raw token, no prefix.** We prepend `Bearer ` ourselves
  (`frontend/src/api.ts` → `authHeaders()`). So what you described — raw token
  in `authToken` — is exactly right.
- No other header, no cookie, no query parameter.
- Preflight `OPTIONS` never carries a token; `CorsFilter` answers it before the
  auth filter runs.

### 1.2 Validation — now RS256 against your JWKS

We have added a second verification mode alongside the existing HS256 one:

```properties
# à activer chez nous (env var) — défaut vide = contrôle désactivé
devguard.security.jwks-url=${DEVGUARD_JWKS_URL:}
# ex. DEVGUARD_JWKS_URL=http://100.79.192.55:8080/api/.well-known/jwks.json
```

| Question | Answer |
| --- | --- |
| RS256 signature against your JWKS? | **Yes.** `SHA256withRSA` with the `n`/`e` of the matching `kid`. JWKS fetched server-side, cached 5 min, refetched when an unknown `kid` arrives (key rotation), previous keys kept if the network drops. |
| `exp` checked? | **Yes** — rejected when past. |
| `nbf` checked? | **Yes** — rejected when in the future. |
| `iss` / `aud` required? | **No.** Never read, never required. Present or absent, both accepted. |
| Which claim is the user id? | **`sub`.** Exposed to our controllers as request attribute `devguard.userId`. If `sub` is absent the request still proceeds with an empty subject — tell us if you use another claim and we switch. |
| Which header? | Only `Authorization: Bearer`. |

**Default is OFF** (empty URL), so our dev app, tests and CI stay open. We
enable it with one env var the moment your token bridge is ready — please tell
us when to flip it.

### 1.3 CORS

Already in place, verified end to end:

```properties
devguard.cors.allowed-origins=http://localhost:5173,http://127.0.0.1:5173,http://100.68.120.63:4200
```

- Your origin `http://100.68.120.63:4200` → **already allowed**, on `/api/**`
  and on `/ai-page/**` (the static bundle, so a cross-origin ESM `import()` works).
- Allowed headers: `*` → `Authorization` and `Content-Type` are both covered.
- `OPTIONS` preflight: answered at `HIGHEST_PRECEDENCE`, **before** auth, so it
  never needs a token and always carries `Access-Control-Allow-Origin`.
- A `401` response also carries the CORS headers, so your browser can read it
  instead of showing an opaque network error.
- **Send us your production origin** and we add it.

### 1.4 401 / expiry — `authRequired` added

Both channels, same rule as the other signals:

| Channel | Signature |
| --- | --- |
| DOM event | `authRequired`, `detail: {}`, `bubbles` + `composed` |
| Callback prop | `onUnauthorized?: () => void` |

Behaviour on a `401`:

1. the page does **not** show a raw `HTTP 401` — it shows
   *« Authentification requise : la session n'est pas reconnue »*;
2. `authRequired` is dispatched (and `onUnauthorized` called if you pass it);
3. you refresh the token and call `handle.update({ authToken })`;
4. the analysis **resumes by itself** — no re-click, no remount.

**`update()` really replaces the token — no stale closure.** Verified in a
headless browser against a foreign origin:

```
mount with authToken: 'TOKEN-A'   → API call sent  Authorization: Bearer TOKEN-A
update({ authToken: 'TOKEN-B' }) → API call sent  Authorization: Bearer TOKEN-B
```

(`configureApi` writes module-level state; `authHeaders()` reads it at call
time; the page re-runs the configuration effect whenever `authToken` changes.)

### 1.5 Autoload — `autoLoad` added

```ts
autoLoad?: boolean   // défaut false
```

Pass **`autoLoad: true`** and the report loads on its own — no click on
« Lancer l'analyse ». Verified:

```
mount { runId, autoLoad: true }  →  EVENT reportReady {"runId":"scan-007"}
```

with the request sequence firing immediately
(`POST /api/analyses/… → GET → GET /api/reports/… → POST/GET …/pdf`) and
**no** user interaction. Default stays `false`, so a bare `runId` still opens
the friendly empty state.

### 1.6 ID mapping

**Confirmed: your `runId` is exactly our `scanId`.** Same string, 1:1, no
translation:

- your route `/scans/:runId` → `mountAiPage(el, { runId })` → our
  `/api/analyses/{scanId}` and `/api/reports/{scanId}`;
- the value is the id **Module D produces** (the `scanId` field of the
  `scan-completed` message, and the path segment of
  `GET /api/contract/scans/{id}`).

We never invent, resolve or translate ids. **If your `/scans/:runId` uses a
different id than Module D's, tell us the mapping rule** — we have no lookup
endpoint today and would add one if needed.

### 1.7 Scan data — we read Module D ourselves

| Question | Answer |
| --- | --- |
| Do you read scan results from Module D? | **Yes, server-side**, in our own backend — `HttpScanFacade` calls `GET /api/contract/scans/{id}/summary` and `/findings`. |
| With which credential? | **A dedicated service token, `X-Scanner-Token`** — configured with `SCAN_MODULE_TOKEN` (env) / `devguard.scan.token`. It is **not** your JWT, and it is **not** a token you provision: it comes from Module D. |
| The user's JWT? | **No** — your JWT never leaves our API. |
| Who provides it? | **Module D does** — his API started requiring `X-Scanner-Token` (it answers `401 {"error":"Missing or invalid X-Scanner-Token header"}` without it). We are asking him for the value. |
| Base URL | Our config: `SCAN_MODULE_BASE_URL=http://100.107.155.89:8080/api`. |

> **Correction to an earlier answer:** we previously said Module D needed no
> credential. He now requires one, so that statement is obsolete. Nothing
> changes for you — we call him, not you — but the data path below is the
> accurate one.

Data path: **browser → our API (user JWT) → our backend → Module D (Tailscale,
`X-Scanner-Token`)**. You proxy nothing; the page talks only to us.

### 1.8 Events vs callbacks

**Same payloads** in both forms — the event `detail` carries exactly what the
callback receives:

| Callback | Event | Payload |
| --- | --- | --- |
| `onOpenScan(runId)` | `openScan` | `{ runId }` |
| `onReportReady(runId)` | `reportReady` | `{ runId }` |
| `onBackToProjects()` | `backToProjects` | `{}` |
| `onUnauthorized()` | `authRequired` | `{}` |

**One or the other, precisely:** the DOM event **always** fires; the callback
fires **only if you pass it**. So:

- keep your three (four) callbacks and add **no** listener → you get one signal;
- drop the callbacks and listen to the events → you get one signal;
- do both → you are notified twice.

You currently pass callbacks: that is correct as-is, nothing to change.

### 1.9 Assets and versioning

| Item | Answer |
| --- | --- |
| `v1.0.0` immutable? | **Yes — frozen and still online, byte-identical** (165 966 octets for `ai-page.umd.js`). We will not touch it again. |
| Where are the new features? | **`v1.1.0`** — additive only (`authRequired`, `autoLoad`), no breaking change. |
| Breaking change? | We bump the major segment (`v2.0.0`) and **warn you first**. |
| HTTPS? | **Not yet** — see below. |
| `apiBase` is the root? | **Yes.** We append `/api/…`. `apiBase = http://100.103.179.38:8080` → `http://100.103.179.38:8080/api/analyses/{scanId}`. Trailing slashes are stripped. |

**New URLs (use these):**

| Role | URL |
| --- | --- |
| UMD | `http://100.103.179.38:8080/ai-page/v1.1.0/ai-page.umd.js` |
| ESM | `http://100.103.179.38:8080/ai-page/v1.1.0/ai-page.js` |
| CSS | `http://100.103.179.38:8080/ai-page/v1.1.0/ai-page.css` |

`v1.0.0` stays served for as long as you need it — migrate when convenient.

**HTTPS / mixed content.** We terminate no TLS today: the backend speaks plain
HTTP on `8080`. The moment your shell is served over `https://`, the browser
will block `http://…` scripts, stylesheets and `fetch` as mixed content. Two
ways out — pick one and we do it:

1. **you put a reverse proxy in front of us** (nginx/Caddy, TLS terminated
   there) and give us the HTTPS origin for `apiBase` and the three asset URLs —
   we add it to `devguard.cors.allowed-origins`;
2. **we enable TLS directly** (`server.ssl.*` in Spring Boot) — we need a
   certificate or a self-signed one for the LAN.

We will confirm with you **before** you switch the shell to HTTPS.

### 1.10 Extra props

**No.** Send exactly what you already send:

```ts
{ runId, apiBase, authToken, embedded }   // + autoLoad: true  (§1.5)
```

No `projectId`, no `imageId`, no `severity`, no `locale`:

- everything is resolved **server-side from `runId`** — image, scanner,
  severities and fixes all come back in the report;
- the page has no locale prop: it is French-only today. If you need i18n, tell
  us and we will add `locale` as a real feature rather than a dead prop.

Callbacks available if you want them: `onOpenScan`, `onReportReady`,
`onBackToProjects`, `onUnauthorized`.

### 1.11 Your note on `authToken: null`

Understood, and agreed: **`null` is not "anonymous allowed" in production.**
With `devguard.security.jwks-url` set, a request without a token gets `401`
before any controller runs — there is no anonymous path to fall back to. The
open mode only exists when *both* security properties are empty, which is our
dev/test/CI configuration.

---

## 2. API contract

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/analyses/{scanId}` | start an analysis |
| `GET` | `/api/analyses/{scanId}` | poll status |
| `GET` | `/api/reports/{scanId}` | report + AI explanations |
| `POST` | `/api/reports/{scanId}/pdf` | generate the PDF |
| `GET` | `/api/reports/{scanId}/pdf` | download the PDF (`application/pdf`) |
| `POST` | `/api/analyses/{scanId}/chat` | **streaming answer (`text/event-stream`)** |

`404` = unknown run, `400` = invalid request (blank message), `401` = missing,
expired or rejected token (→ `authRequired`, §1.4).

### 2.1 Explanation API

```http
GET /api/reports/12
Authorization: Bearer <votre-jwt>
Accept: application/json
```

```json
{
  "scanId": "12",
  "image": "nginx:1.25.3-alpine",
  "scannerVersion": "Trivy 0.76.2",
  "scanDate": "2026-11-28T14:32:00Z",
  "status": "COMPLETED",
  "errorMessage": null,
  "vulnerabilities": [
    {
      "cveId": "CVE-2024-6387",
      "packageName": "openssh",
      "installedVersion": "1:8.4p1-5",
      "fixedVersion": "1:9.8p1-1",
      "severity": "CRITICAL",
      "scannerDescription": "Région d'allocation non sûre dans le serveur SSH (regreSSHion).",
      "explanation": "Race condition permettant l'exécution de code à distance sans authentification.",
      "impact": "Prise de contrôle totale de l'hôte à distance.",
      "recommendation": "Mettre à jour openssh vers la version correctif indiquée.",
      "sources": ["https://www.openssh.com/txt/release-9.8p1"],
      "aiGenerated": true,
      "contextSufficient": true
    }
  ]
}
```

`explanation`, `impact`, `recommendation` and `sources` are `null` / `[]` when
the scanner gave us no context — the page then shows the scanner text alone and
labels the block as scanner data instead of AI output.

### 2.2 Streaming answer

```http
POST /api/analyses/12/chat
Authorization: Bearer <votre-jwt>
Content-Type: application/json
Accept: text/event-stream

{ "message": "explique CVE-2024-6387", "history": [ { "role": "user", "content": "…" } ] }
```

`history` is optional; we keep the last 12 turns.

```
event:token
data:{"t":"La vulnérabilité critique"}

event:token
data:{"t":" de ce scan est CVE-2024-6387."}

event:done
data:{}
```

On failure the stream ends with one `event:error` instead of `event:done`:

```
event:error
data:{"message":"quota dépassé"}
```

The answer is grounded in the stored report and in a RAG search over our CVE
dataset — it is not a free-form chat.

---

## 3. Verification log (headless browser, foreign origin)

Shell page on `http://localhost:4200`, bundle + API on `http://localhost:4201`,
UMD loaded cross-origin, no build step on the host side:

```
origin=http://localhost:4200
global=object
AI_PAGE_EVENTS=["openScan","reportReady","backToProjects","authRequired"]
handle=function/function
pageRendered=true
cssApplied=rgb(5, 7, 10)                 ← stylesheet applied cross-origin
autoLoaded=true
EVENT reportReady {"runId":"scan-007"}   ← fired with autoLoad, no click
EVENT openScan    {"runId":"scan-007"}
EVENT backToProjects {}
EVENT authRequired {}                    ← 401 path
errorShown=true                          ← specific message, not "HTTP 401"
lastAuth=Bearer TOKEN-B                  ← update() replaced the token
unmountedEmpty=true
```

Backend: `mvn test` → **BUILD SUCCESS**, 15 modules green, including
`JwtAuthFilterTest` (10) and `JwtAuthJwksTest` (12).

---

## 4. What we need from you

1. **Tell us when to enable JWKS** — we set
   `DEVGUARD_JWKS_URL=http://100.79.192.55:8080/api/.well-known/jwks.json`
   and your tokens start being enforced. Nothing else changes on our side.
2. **Confirm `sub` is present** in your JWTs (it is our user id, §1.2).
3. **Send your production origin** for `devguard.cors.allowed-origins`.
4. **Pick the HTTPS option** of §1.9 before you move the shell to `https://`.
5. **Confirm the id rule** of §1.6 — is your `/scans/:runId` the Module D scan id?
6. Switch your asset URLs to **`v1.1.0`** and add **`autoLoad: true`**; keep
   `v1.0.0` only until you have moved.

Nothing on our side needs your code, your proxy or your credentials.
