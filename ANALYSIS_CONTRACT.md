# Contrat du module `analysis` (scan → analysis → REST / Kafka)

Le module `analysis` transforme un scan terminé en rapport structuré + PDF,
enri**chis par IA (RAG + Spring AI)**. Il consomme deux entrées (façade `scan`,
événement « scan terminé ») et produit deux sorties (endpoints REST, événement
« analyse terminée »). **Tant que ces formats sont respectés, rien d'autre ne
change** côté analysis — ni le frontend, ni le scan, ni Kafka.

Responsable : Med Amine Sdiri — fichier des DTO :
`analysis/service-api/src/main/java/net/devguard/analysis/service/api/`

---

## 1. Le module en bref

```
« scan terminé » ──► contexte NVD (cache Caffeine, sinon HTTP protégé retries + circuit breaker)
                  ──► recherche sémantique (magasin vectoriel Lucene + embeddings Jina)
                  ──► LLM (Groq via Spring AI) : explication / impact / recommandation en JSON validé
                  ──► persistance + événement « analyse terminée »
                  ──► rapports REST + PDF téléchargeable
```

- **Le scanner détecte, l'IA explique** : le LLM n'invente jamais de vulnérabilité ;
  chaque explication est rattachée à un finding réel et à des sources citées.
- Traitement **toujours asynchrone** (pool borné de 4 threads) : aucune génération
  IA ni PDF dans le fil d'une requête HTTP.
- **Profil `mock` (défaut)** : findings du mock (cf. `CLAIR_CONTRACT.md`), contexte
  CVE local, Kafka désactivé → démo autonome.
- **Profil réel (sans `mock`)** : Kafka actif + bean `ScanFacadePort` requis.

---

## 2. Entrées (ce que le module consomme)

### 2.1 Findings du scan — façade `ScanFacadePort`

**Contrat complet, règles et données mock : voir `CLAIR_CONTRACT.md`.**
Résumé :

```java
public interface ScanFacadePort {
    Optional<ScanSummary> getScanSummary(String scanId);   // image, scannerVersion, scanDate, status
    List<FindingDto> getFindings(String scanId);          // cveId, packageName, versions,
}                                                         // severity, scannerDescription, layerOrSource
```

- `severity` en majuscules : `CRITICAL | HIGH | MEDIUM | LOW | UNKNOWN`.
- `getScanSummary` → `Optional.empty()` si scanId inconnu (l'API renvoie alors `404`).
- **Deux modes de branchement**, pilotés par `devguard.scan.base-url` :
  - **vide** → mode simulé (`MockScanFacade` en profil `mock`, sinon stub vide) ;
  - **renseignée** → `HttpScanFacade` interroge vos endpoints réels :
    `{base}/contract/scans/{id}/summary` et `{base}/contract/scans/{id}/findings`
    (cf. `CLAIR_CONTRACT.md` §3). Ex. Tailscale :
    `SCAN_MODULE_BASE_URL=http://<ip-tailscale>:8080/api` dans un `.env`.
- Brancheable sans rien changer au reste (cf. section 5).

### 2.2 Déclencheur asynchrone — événement « scan terminé »

| | |
|---|---|
| Topic Kafka | `scan-completed` (prop. `devguard.kafka.topic.scan-completed`) |
| Consumer group | `analysis-group` |
| Consommateur | `ws-messaging/ScanCompletedConsumer` — **actif uniquement hors profil `mock`** |
| Effet | `AnalysisFacade.requestAnalysis(scanId)` — déclenche l'analyse en arrière-plan |

Payload attendu (JSON) :

```json
{"scanId": "scan-001", "image": "nginx:1.24", "status": "TERMINATED", "timestamp": "2026-11-28T10:00:00Z"}
```

**Règles :**
- Seul `scanId` est obligatoire ; l'extraction est tolérante (le payload peut
  aussi être l'identifiant brut).
- **Idempotent** : un événement reçu deux fois ne crée pas deux analyses
  (contrainte d'unicité sur `scanId`).
- Un scanId inconnu → statut `FAILED` côté analysis, sans bloquer les autres scans.

---

## 3. Sorties (ce que le module produit)

### 3.1 Endpoints REST — base `http://localhost:8080`, préfixe `/api` (CORS ouvert)

| Méthode | Chemin | Codes | Corps |
|---|---|---|---|
| `POST` | `/api/analyses/{scanId}` | **202** · 401 · 404 | déclenche l'analyse → `AnalysisStatusView` |
| `GET` | `/api/analyses/{scanId}` | 200 · 401 · 404 | `AnalysisStatusView` |
| `GET` | `/api/reports/{scanId}` | 200 · 401 · 404 | `ReportView` |
| `POST` | `/api/reports/{scanId}/pdf` | **202** · 401 · 404 | demande de génération PDF → `PdfStatusView` |
| `GET` | `/api/reports/{scanId}/pdf` | 200 · 401 · 404 | `application/pdf` (`Content-Disposition: attachment`) |
| `GET` | `/api/scans` | 200 · 503 | catalogue des scans de l'utilisateur → `ScanSummaryView[]` |
| `POST` | `/api/analysis/scan-completed` | **202** · 400 · 401 · 404 · 503 | notification « scan terminé » du module scan (serveur → serveur) |

**Authentification.** Toutes les routes `GET`/`POST` utilisateur exigent
`Authorization: Bearer <JWT>` (401 sinon). La seule exception est
`POST /api/analysis/scan-completed`, appelée par le module scan : elle est
authentifiée par l'en-tête `X-Scanner-Token` (comparé à `devguard.scan.token`,
refus si non configuré) et reçoit soit le corps `userId`, soit l'en-tête
`X-User-Id`. `GET /api/scans` transmet `X-User-Id` au module scan : ce
dernier ne renvoie que les scans de cet utilisateur.

**Notification de scan terminé (module scan → module analysis).**

```jsonc
// POST /api/analysis/scan-completed   Headers: X-Scanner-Token, X-User-Id (repli)
{ "scanId": "scan-007", "userId": "42", "image": "nginx:1.24",
  "scannerVersion": "Trivy 0.76.2", "completedAt": "2026-11-27T18:57:18Z",
  "totalFindings": 7, "severityCounts": { "CRITICAL": 1, "HIGH": 3 } }
// 202 → { "scanId": "scan-007", "status": "ACCEPTED" }
// 401 → { "error": "Missing or invalid X-Scanner-Token header" }
// 404 → scan inconnu ou appartenant à un autre utilisateur (à rejouer)
```

Le rapport est enregistré **avant** la réponse `202` ; l'analyse suit en
arrière-plan. Un envoi répété est idempotent (aucune seconde analyse), ce qui
permet la coexistence avec le consommateur Kafka legacy
(`devguard.scan.outcomes`).

#### DTO (records `service-api`)

```java
public record AnalysisStatusView(String scanId, String status, String errorMessage) {}

public record PdfStatusView(String scanId, String pdfStatus) {}          // NOT_GENERATED | GENERATING | READY | FAILED

public record ReportView(
        String scanId, String image, String scannerVersion, String scanDate,
        String status, String errorMessage,
        List<VulnerabilityView> vulnerabilities) {

    public record VulnerabilityView(
            String cveId, String packageName, String installedVersion, String fixedVersion,
            String severity, String scannerDescription,        // ── données scanner ──
            String explanation, String impact, String recommendation,   // ── généré par l'IA ──
            List<String> sources, boolean aiGenerated, boolean contextSufficient) {}
}
```

- `status` (analyse) : `PENDING` · `IN_PROGRESS` · `COMPLETED` ·
  `PARTIAL` (au moins une analyse IA a échoué — rapport quand même disponible) · `FAILED`.
- `aiGenerated=true` + présence des champs `explanation/impact/recommendation`
  = interprétation IA ; tout le reste vient du scanner (séparation exigée,
  identique dans le PDF avec un marqueur `[IA]`).
- `contextSufficient=false` : le contexte récupéré était incomplet (mention
  affichée telle quelle dans le rapport).
- `explanation/impact/recommendation` peuvent être `null` (mode dégradé,
  finding conservé sans analyse).
- `POST` = **202 immédiat**, traitement en arrière-plan (poller `GET /api/analyses/{scanId}`).

#### Exemple de réponse `GET /api/reports/scan-001`

```json
{
  "scanId": "scan-001",
  "image": "nginx:1.24",
  "scannerVersion": "Clair 4.7.4",
  "scanDate": "2026-11-17T10:00:00Z",
  "status": "COMPLETED",
  "errorMessage": null,
  "vulnerabilities": [
    {
      "cveId": "CVE-2023-44487",
      "packageName": "nginx",
      "installedVersion": "1.24.0",
      "fixedVersion": "1.25.3",
      "severity": "HIGH",
      "scannerDescription": "HTTP/2 Rapid Reset attack enables denial of service via stream reset flooding.",
      "explanation": "CVE-2023-44487 affects the HTTP/2 implementation in nginx 1.24.0. …",
      "impact": "The rapid-reset flood can exhaust server resources, causing a denial-of-service …",
      "recommendation": "Upgrade nginx to version 1.25.3 or later …",
      "sources": ["CVE-2023-44487", "https://nvd.nist.gov/vuln/detail/CVE-2023-44487", "CVE-2023-39325"],
      "aiGenerated": true,
      "contextSufficient": true
    }
  ]
}
```

(Le mock produit les **7 findings** de `CLAIR_CONTRACT.md` dans le même ordre.)

### 3.2 Événement « analyse terminée » (analysis → reste du système)

| | |
|---|---|
| Topic Kafka | `analysis-completed` (prop. `devguard.kafka.topic.analysis-completed`) |
| Clé de message | `scanId` |
| Producteur | `dal-messaging/KafkaAnalysisEventAdapter` — **profil `!mock`** |

```json
{"scanId": "scan-001", "status": "COMPLETED", "timestamp": "2026-11-28T10:00:00Z"}
```

- `status` : `COMPLETED` · `PARTIAL` · `FAILED`.
- Cible : module `scan` (état final du scan) et/ou frontend (notification).

---

## 4. Données mock actuelles (cible « identique »)

Profil `mock`, `POST /api/analyses/scan-001` puis poll → rapport sur l'image
**nginx:1.24** (scanner **Clair 4.7.4**, scanDate **2026-11-17T10:00:00Z**),
7 vulnérabilités :

| # | cveId | package | fixed | severity | analyse IA |
|---|---|---|---|---|---|
| 1 | CVE-2023-44487 | nginx | 1.25.3 | HIGH | explication + impact + recommandation + sources |
| 2 | CVE-2024-3094 | xz-utils | 5.6.1+really5.4.5-1 | CRITICAL | idem |
| 3 | CVE-2023-4911 | glibc | 2.38-0ubuntu7.3 | HIGH | idem |
| 4 | CVE-2024-6387 | openssh | 9.8p1 | HIGH | idem |
| 5 | CVE-2023-38545 | curl | 8.4.0-1 | HIGH | idem |
| 6 | CVE-2022-0778 | openssl | 3.0.2-3ubuntu1 | HIGH | idem |
| 7 | CVE-2024-21626 | runc | 1.1.12 | HIGH | idem |

---

## 5. Branchement réel (sans toucher au reste)

Tout est déjà câblé derrière des profils/clés — **aucune modification dans
`service-impl`, `ws-rest`, `dal-*` ni frontend** :

1. **Findings réels** : écrire une classe `implements ScanFacadePort`,
   la mettre `@Profile("!mock")` (cf. `CLAIR_CONTRACT.md` §3).
2. **Kafka** : broker sur `KAFKA_BOOTSTRAP_SERVERS` (défaut `localhost:9092`),
   topics `scan-completed` + `analysis-completed` créés, lancer **sans** le
   profil `mock` → consommateur et producteur s'activent.
3. **Clés** : `analysis/.env` → `GROQ_API_KEY` (LLM), `RAG_EMBED_API_KEY`
   (embeddings Jina). ⚠️ Ne pas définir `GROQ_API_KEY` dans les variables
   d'environnement de la configuration de run IntelliJ (le `.env` serait ignoré).
4. **RAG** : le magasin vectoriel `analysis/vectorstore` est déjà ingéré ;
   sans lui, l'analyse fonctionne quand même (prompt sans passages du corpus).

---

## 6. Hors scope (à ne pas me fournir)

- **Soumission d'image, exécution du scanner, normalisation de sa sortie,
  persistance des findings** → module `scan` (je ne lis que `ScanFacadePort`).
- **Broker, topics, config Kafka** → membre Kafka (je fournis seulement le
  consommateur et le producteur décrits ci-dessus).
- **UI, authentification** → frontend / à arbitrer avec l'encadrant.
- **Contexte NVD, prompts, LLM, embeddings, PDF** → gérés interne au module,
  derrière mes ports (`dal-api`) ; personne n'a rien à produire là-dessus.
- **gRPC** : contrat défini dans `GRPC_CONTRACT.md` (deux `.proto`, un par
  sens). Il est **désactivé par défaut** — la section 5 fonctionne très bien en
  co-déploiement ; à activer seulement si les modules sont dans des processus
  distincts.
