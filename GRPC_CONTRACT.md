# Contrat gRPC du module `analysis`

Deux `.proto`, deux sens : `analysis` **appelle** la façade du module scan, et
**expose** la sienne. Tant que ces fichiers sont respectés, rien d'autre ne
change — ni le REST, ni Kafka, ni le frontend.

Fichiers source :
- client (vers le scan) : `analysis/service-grpc-cli/src/main/proto/devguard/scan/v1/scan_facade.proto`
- serveur (analysis) : `analysis/ws-grpc/src/main/proto/devguard/analysis/v1/analysis_facade.proto`

---

## Vue d'ensemble

```
        Module D (scan)                              Module B (analysis)
               │                                              ▲
               │   service ScanFacade                         │
               │   (serveur gRPC côté scan)                   │
               │◄─────────────────────────────────────────────┤ service-grpc-cli
               │                                              │  (client, câblé dans app)
               │                                              │
               │   service AnalysisFacade                     │
               │◄─────────────────────────────────────────────┤ ws-grpc (serveur gRPC)
               │                                              │
```

| Sens | `.proto` | Package proto | Java généré | Module |
|---|---|---|---|---|
| `analysis` → `scan` | `devguard/scan/v1/scan_facade.proto` | `devguard.scan.v1` | `net.devguard.scan.v1` | `service-grpc-cli` |
| `analysis` → API | `devguard/analysis/v1/analysis_facade.proto` | `devguard.analysis.v1` | `net.devguard.analysis.v1` | `ws-grpc` |

---

## 1. Côté client — `service-grpc-cli` appelle le module scan

**Service** : `devguard.scan.v1.ScanFacade`

| RPC | Requête | Réponse | Correspond à |
|---|---|---|---|
| `GetScanSummary` | `{ scan_id }` | `ScanSummary` | `ScanFacadePort.getScanSummary(scanId)` |
| `GetFindings` | `{ scan_id }` | `FindingsResponse { repeated Finding }` | `ScanFacadePort.getFindings(scanId)` |

`ScanSummary` : `scan_id`, `image`, `scanner_version`, `scan_date` (ISO-8601 UTC), `status`.
`Finding` : `cve_id`, `package_name`, `installed_version`, `severity`, et en
**`optional`** `fixed_version`, `scanner_description`, `layer_or_source`.

> `optional` est volontaire : en proto3 un champ `string` absent vaut `""`, ce
> qui serait indistinguable d'une chaîne réellement vide. `optional` permet de
> traduire « absent » → `null` dans `FindingDto`, comme en HTTP.

### Mapping des statuts gRPC

| Statut gRPC reçu | Traduction côté `analysis` |
|---|---|
| `NOT_FOUND` | `Optional.empty()` / `List.of()` — scan inconnu, **pas une erreur** |
| `UNAVAILABLE` | `IllegalStateException("module scan injoignable (…)")` → rapport `FAILED` |
| `DEADLINE_EXCEEDED` | `IllegalStateException("delai depasse (… ms) sur …")` → `FAILED` |
| `UNAUTHENTICATED` / `PERMISSION_DENIED` | `IllegalStateException("authentification refusee …")` → `FAILED` |
| tout autre statut | `IllegalStateException("statut gRPC …")` → `FAILED` |

Le client est **`AutoCloseable`** : le canal est fermé à la destruction du bean.

### Transport et authentification

- **Canal en clair** (`usePlaintext()`) — pas de TLS à ce stade.
- **Deadline** par appel, défaut **5 000 ms**.
- **Aucune metadata d'authentification n'est envoyée par notre client.**
  L'en-tête `X-Scanner-Token` concerne **uniquement le transport HTTP**
  (`CLAIR_CONTRACT.md` §3) ; si le module scan exige une authentification en
  gRPC, il appliquera sa propre metadata — dites-nous laquelle et nous
  l'ajouterons.
- Port attendu côté scan : **9090** (valeur par défaut du client, à préciser
  dans la cible).

---

## 2. Côté serveur — `ws-grpc` expose `AnalysisFacade`

**Service** : `devguard.analysis.v1.AnalysisFacade` — miroir exact de
`service-api` (aucun type REST ni Kafka dans ce fichier).

| RPC | Requête | Réponse | Remarque |
|---|---|---|---|
| `RequestAnalysis` | `{ scan_id }` | `AnalysisStatus` | asynchrone : accuse réception, idempotent |
| `GetStatus` | `{ scan_id }` | `AnalysisStatus` | lecture synchrone de l'état |
| `GetReport` | `{ scan_id }` | `Report` | scan + findings + enrichissements IA |
| `RequestReportPdf` | `{ scan_id }` | `PdfStatus` | retour immédiat du statut |
| `GetReportPdf` | `{ scan_id }` | `PdfDocument { bytes }` | téléchargement |

Messages principaux :
- `AnalysisStatus` : `scan_id`, `status` (`PENDING | IN_PROGRESS | COMPLETED | PARTIAL | FAILED`), `optional error_message`
- `Report` : `scan_id`, `image`, `scanner_version`, `scan_date`, `status`,
  `optional error_message`, `repeated Vulnerability`
- `Vulnerability` : champs scanner + champs IA en `optional`
  (`explanation`, `impact`, `recommendation`), `repeated sources`,
  `ai_generated`, `context_sufficient`
- `PdfDocument` : `scan_id`, `content_type`, `content` (octets)

### Mapping des erreurs

| Côté `analysis` | Statut gRPC renvoyé |
|---|---|
| `IllegalArgumentException` (scan inconnu) | `NOT_FOUND` + message |
| `Optional.empty()` sur `getStatus` / `getReport` / `getReportPdf` | `NOT_FOUND` + `Ressource introuvable pour scan …` |
| toute autre exception | `INTERNAL` + message générique (détail dans les logs serveur) |

Le serveur **ne voit que `service-api`** : aucune dépendance vers
`service-impl`, `dal-*` ni `infra` (règle Pyramid `ws-* → service-api`).

### Activation

Le serveur gRPC est **désactivé par défaut** (le module fonctionne en REST) :

```
GRPC_ENABLED=true     # devguard.grpc.enabled
GRPC_PORT=9091        # devguard.grpc.port
```

---

## 3. Configuration

| Variable d'environnement | Propriété | Défaut | Rôle |
|---|---|---|---|
| `SCAN_MODULE_GRPC_TARGET` | `devguard.scan.grpc-target` | *(vide)* | cible `host:port` du module scan → **active le transport gRPC** |
| `SCAN_MODULE_GRPC_DEADLINE_MS` | `devguard.scan.grpc-deadline-ms` | `5000` | deadline par appel |
| `SCAN_MODULE_BASE_URL` | `devguard.scan.base-url` | *(vide)* | base HTTP (`…/api`) — utilisée si la cible gRPC est vide |
| `SCAN_MODULE_TOKEN` | `devguard.scan.token` | *(vide)* | `X-Scanner-Token` — **HTTP uniquement** |
| `GRPC_ENABLED` | `devguard.grpc.enabled` | `false` | exposition de `AnalysisFacade` en gRPC |
| `GRPC_PORT` | `devguard.grpc.port` | `9091` | port du serveur gRPC |

### Sélection du transport vers le module scan

Priorité stricte, testée dans `ScanFacadeConfig` :

1. `devguard.scan.grpc-target` non vide → **gRPC** (`GrpcScanFacade`)
2. sinon `devguard.scan.base-url` non vide → **HTTP** (`HttpScanFacade`)
3. sinon profil `mock` → `MockScanFacade` (données simulées)
4. sinon → **stub vide** (tout est `empty()` / `[]`)

---

## 4. Dépendances et règles d'architecture

| Module | Dépend de | Contenu |
|---|---|---|
| `service-grpc-cli` | gRPC + protobuf **uniquement** | `.proto` scan, stubs générés, `ScanFacadeGrpcClient` |
| `ws-grpc` | `service-api` + gRPC + protobuf | `.proto` analysis, `AnalysisGrpcService`, `GrpcServerConfig` |
| `app` | les deux | `GrpcScanFacade` (traduction proto → `ScanFacadePort`) + câblage |

**Écart assumé par rapport à la spec §6.3** : le tableau place
`service-grpc-cli` sous `service-api`. Nous ne faisons **pas** dépendre le
client gRPC de `service-api` : il ne connaît que protobuf et gRPC, et la
traduction vers `ScanFacadePort` vit dans `app`, seul endroit où les classes
concrètes se rencontrent (même motif que `HttpScanFacade`). Cela garde le
contrat proto isolé de la logique métier.

Contraintes vérifiées par ArchUnit (`PyramidBoundaryTest`) :
- `io.grpc..` n'est référencé **que** par `service-grpc-cli`, `ws-grpc` et les
  stubs générés (`net.devguard.analysis.v1`) ;
- `service-grpc-cli` n'est référencé **que** par `app` ;
- `ws-grpc` ne dépend que de `service-api` (pas de `service-impl`, `dal-*`, `infra`).

---

## 5. Tests

| Test | Module | Couvre |
|---|---|---|
| `ScanFacadeGrpcClientTest` | `service-grpc-cli` | OK, `NOT_FOUND`, `UNAVAILABLE`, deadline, champs `optional`, cible vide |
| `AnalysisGrpcServiceTest` | `ws-grpc` | les 5 RPC, mapping des erreurs, champs du rapport |
| `GrpcScanFacadeTest` | `app` | traduction proto → `ScanFacadePort`, `null` vs `""` |
| `ScanFacadeConfigTest` | `app` | priorité gRPC > HTTP > mock > stub |
| `PyramidBoundaryTest` | `app` | confinement `io.grpc` et de `service-grpc-cli` |

Serveurs de test **in-process** (`grpc-inprocess`) : aucun port ouvert, aucune
dépendance réseau.

---

## 6. Hors scope

- **L'authentification gRPC** : à définir avec le module scan s'il en exige une
  (voir §1).
- **TLS** : canal en clair pour l'instant, à arbitrer (reverse proxy ou
  `server.ssl`) comme pour le REST.
- **Le REST et Kafka restent inchangés** : gRPC est un transport
  supplémentaire, jamais une obligation — aucun appel REST ni message Kafka
  n'est conditionné à l'activation de gRPC.
- **La soumission d'image, l'exécution du scanner et la persistance des
  findings** restent côté module `scan`.
