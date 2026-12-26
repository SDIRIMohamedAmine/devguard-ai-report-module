# Module D: user scans, end to end

**For:** the developers of Module A (projects, images, shell) and Module B (AI analysis)
**From:** Module D (scanner)
**No endpoint changes.** Same Kafka topics, same URLs. What's new: a `userId`
field, an `X-User-Id` header, and one HTTP call from D to B.

---

## 1. The flow

```
 user ──uploads image──▶ Module A
                            │  Kafka devguard.scan.requests   { ..., "userId": "42" }   ◀── NEW field
                            ▼
                         Module D ──GET /api/internal/images/{imageId}/archive──▶ Module A   (unchanged)
                            │  Trivy scan
                            │  Kafka devguard.scan.progress   TERMINÉE + scannerResultId  (unchanged)
                            │
                            └──POST {MODULE_B_NOTIFY_URL}  { "scanId": "scan-007", "userId": "42", ... } ──▶ Module B   ◀── NEW
                                                                         │
             Module B ──GET /api/contract/scans/scan-007  + X-User-Id: 42 ──▶ Module D   (same endpoint, NEW header)

 user's browser ──▶ Module A shell ──proxy /api/contract/runs/** + X-User-Id──▶ Module D   (same endpoint, NEW header)
```

A user only ever sees their own scans. Scans started on Module D's own test
endpoints (manual upload, registry test) are never shown to users or sent to
the AI module.

---

## 2. Module A: what to add

### 2.1 `userId` in the scan request (required)

Add the user who started the scan (or who owns the scheduled scan) to the JSON
you already publish on `devguard.scan.requests`. `projectId` is optional.

```json
{
  "scanRunId": 12,
  "imageId": 4,
  "imageName": "nginx",
  "imageTag": "latest",
  "artifactFileName": "nginx.tar",
  "artifactSizeBytes": 73400320,
  "artifactDigest": "3f...e1",
  "attempt": 1,
  "schemaVersion": "1.0",
  "requestTime": "2026-11-26T10:00:00Z",
  "userId": "42",
  "projectId": "3"
}
```

- A string or a number both work (max 100 characters).
- Use the **same id** you put in `X-User-Id` below.
- A request without `userId` is still scanned and reported (`TERMINÉE`), but
  nobody can read the result and the AI module is not notified.

### 2.2 `X-User-Id` on the shell proxy (required)

Your backend already forwards `/api/contract/**` to Module D with
`X-Scanner-Token`. Also add:

```http
X-User-Id: <id of the logged-in user, from their verified JWT>
```

Module D then returns only that user's runs. Another user's run answers
`404 Run introuvable`; no header returns an empty list.
**Set it from the JWT, never from the browser request**, otherwise any user
could read anyone's scans.

### 2.3 Web component 1.1.0 (optional, recommended)

```html
<script type="module" src="http://100.107.155.89:8080/api/assets/devguard-scans.1.1.0.js"></script>
```

New attribute `analysis-url="/analysis/{scanId}"` shows an **AI analysis**
button on finished runs, and the new cancelable event
`devguard-open-analysis` lets your router open Module B's page. Details and an
Angular example: `frontend/EMBEDDING.md`. The 1.0.0 URL keeps working.

---

## 3. Module B: what to add

### 3.1 An endpoint that receives finished scans (required)

Module D calls it once per finished user scan (`TERMINATED` only; failed scans
are not sent). Pick the path you like and give us the full URL; we set it as
`MODULE_B_NOTIFY_URL`. Example:

```http
POST http://100.103.179.38:<port>/api/analysis/scan-completed
Content-Type: application/json
X-Scanner-Token: <shared DevGuard token>
X-User-Id: 42

{
  "scanId": "scan-007",
  "userId": "42",
  "projectId": "3",
  "scanRunId": 12,
  "attempt": 1,
  "image": "nginx:1.24",
  "status": "TERMINATED",
  "scannerVersion": "Trivy 0.76.2",
  "completedAt": "2026-12-23T10:00:00Z",
  "totalFindings": 84,
  "severityCounts": { "CRITICAL": 1, "HIGH": 32, "MEDIUM": 40, "LOW": 10, "UNKNOWN": 1 }
}
```

- Check `X-Scanner-Token` (same shared token as for every DevGuard call).
- Answer any **2xx** (e.g. `202 Accepted`) as soon as you have stored the
  notice; run the AI analysis afterwards. Module D waits at most 10 s.
- On a non-2xx answer or no answer, Module D retries twice more (after 5 s,
  then 10 s). Be idempotent on `scanId`: the same scan may arrive twice.
- `projectId` is `null` when Module A did not send one.

### 3.2 `X-User-Id` when reading the scan (required)

The contract endpoints are unchanged (`CLAIR_CONTRACT.md`):

```http
GET http://100.107.155.89:8080/api/contract/scans/scan-007
X-Scanner-Token: <shared DevGuard token>
X-User-Id: 42            ← the userId from the notice
```

| Call | Without `X-User-Id` | With another user's id |
|---|---|---|
| `GET /api/contract/scans` | `[]` | that user's scans only |
| `GET /api/contract/scans/{scanId}` (and `/summary`, `/findings`) | `404 Scan introuvable` | `404 Scan introuvable` |

`ScanFacadePort` on your side: pass the user id with the scan id (for example
keep it from the notice) and send it as `X-User-Id`.

---

## 4. Module D settings (for whoever starts Module D)

| Env variable | Meaning |
|---|---|
| `MODULE_B_NOTIFY_URL` | Module B's endpoint from 3.1. Empty = no notification (scans still work). |
| `DEVGUARD_API_TOKEN` | The one shared token: checked on calls to D, sent to A (archive download) and to B (notification). |
| `KAFKA_BOOTSTRAP_SERVERS`, `MODULE_A_BASE_URL` | Unchanged. |

Scans stored before this change have no owner: they stay in Module D's
database but are no longer visible to anyone.
