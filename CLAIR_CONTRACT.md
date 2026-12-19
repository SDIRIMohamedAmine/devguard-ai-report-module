# Contrat Scan → Analysis (clair → DevGuard)

Le module `analysis` lit les scans via **une seule interface Java** :
`ScanFacadePort`. Tant que le partenaire Clair produit ces 2 méthodes avec
ces champs, **rien d'autre ne change** (rapport, IA, PDF, frontend inclus).

Fichier source : `analysis/service-impl/.../ScanFacadePort.java`

---

## 1. Contrat (à implémenter)

```java
public interface ScanFacadePort {

    Optional<ScanSummary> getScanSummary(String scanId);

    List<FindingDto> getFindings(String scanId);

    record ScanSummary(
            String scanId,           // id demandé, ex. "scan-001"
            String image,            // ex. "nginx:1.24"
            String scannerVersion,   // ex. "Clair 4.7.4"
            String scanDate,         // ISO-8601 UTC, ex. "2026-11-17T10:00:00Z"
            String status            // PENDING | RUNNING | TERMINATED | FAILED
    ) {}

    record FindingDto(
            String cveId,              // ex. "CVE-2023-44487"
            String packageName,        // ex. "nginx"
            String installedVersion,   // ex. "1.24.0"
            String fixedVersion,       // ex. "1.25.3" (null si inconnu)
            String severity,           // CRITICAL | HIGH | MEDIUM | LOW | UNKNOWN
            String scannerDescription, // texte Clair (une phrase)
            String layerOrSource       // ex. "layer:sha256:a1b2c3"
    ) {}
}
```

**Règles :**
- `severity` : majuscules (`fromString` accepte minuscules mais renvoie
  `UNKNOWN` si la valeur n'est pas dans l'enum).
- `getScanSummary` doit renvoyer `Optional.empty()` si le scanId est inconnu
  → l'API renvoie **404** (corps vide) sur `POST /api/analyses/{scanId}`.
- `getFindings` : liste vide → rapport `FAILED` « Aucun finding reçu ».
- Ordre des findings : libre (le rapport suit l'ordre renvoyé).

---

## 2. Données mock actuelles (cible « identique »)

`MockScanFacade` — image **nginx:1.24**, scanner **Clair 4.7.4**,
scanDate **2026-11-17T10:00:00Z**, status **TERMINATED**, 7 findings :

| # | cveId | package | installed | fixed | severity | scannerDescription | layerOrSource |
|---|---|---|---|---|---|---|---|
| 1 | CVE-2023-44487 | nginx | 1.24.0 | 1.25.3 | HIGH | HTTP/2 Rapid Reset attack enables denial of service via stream reset flooding. | layer:sha256:a1b2c3 |
| 2 | CVE-2024-3094 | xz-utils | 5.6.1-1 | 5.6.1+really5.4.5-1 | CRITICAL | Malicious code in xz backdoored liblzma, allowing unauthorized access via sshd. | layer:sha256:d4e5f6 |
| 3 | CVE-2023-4911 | glibc | 2.38-0ubuntu7 | 2.38-0ubuntu7.3 | HIGH | Looney Tunables: buffer overflow in GLIBC_TUNABLES processing allows local privilege escalation. | layer:sha256:d4e5f6 |
| 4 | CVE-2024-6387 | openssh | 9.6p1 | 9.8p1 | HIGH | regreSSHion: signal handler race condition in OpenSSH server allows unauthenticated remote code execution. | layer:sha256:g7h8i9 |
| 5 | CVE-2023-38545 | curl | 7.88.1-10 | 8.4.0-1 | HIGH | SOCKS5 heap buffer overflow when curl is asked to pass a hostname to a proxy. | layer:sha256:g7h8i9 |
| 6 | CVE-2022-0778 | openssl | 3.0.2-3 | 3.0.2-3ubuntu1 | HIGH | Infinite loop in BN_mod_sqrt() when parsing an invalid DH parameter. | layer:sha256:j0k1l2 |
| 7 | CVE-2024-21626 | runc | 1.1.7-1 | 1.1.12 | HIGH | File descriptor leak allows container escape via leaked internal file descriptor. | layer:sha256:j0k1l2 |

### JSON équivalent (pour comparer la sortie Clair)

```json
{
  "scanId": "scan-001",
  "image": "nginx:1.24",
  "scannerVersion": "Clair 4.7.4",
  "scanDate": "2026-11-17T10:00:00Z",
  "status": "TERMINATED",
  "findings": [
    {"cveId":"CVE-2023-44487","packageName":"nginx","installedVersion":"1.24.0","fixedVersion":"1.25.3","severity":"HIGH","scannerDescription":"HTTP/2 Rapid Reset attack enables denial of service via stream reset flooding.","layerOrSource":"layer:sha256:a1b2c3"},
    {"cveId":"CVE-2024-3094","packageName":"xz-utils","installedVersion":"5.6.1-1","fixedVersion":"5.6.1+really5.4.5-1","severity":"CRITICAL","scannerDescription":"Malicious code in xz backdoored liblzma, allowing unauthorized access via sshd.","layerOrSource":"layer:sha256:d4e5f6"},
    {"cveId":"CVE-2023-4911","packageName":"glibc","installedVersion":"2.38-0ubuntu7","fixedVersion":"2.38-0ubuntu7.3","severity":"HIGH","scannerDescription":"Looney Tunables: buffer overflow in GLIBC_TUNABLES processing allows local privilege escalation.","layerOrSource":"layer:sha256:d4e5f6"},
    {"cveId":"CVE-2024-6387","packageName":"openssh","installedVersion":"9.6p1","fixedVersion":"9.8p1","severity":"HIGH","scannerDescription":"regreSSHion: signal handler race condition in OpenSSH server allows unauthenticated remote code execution.","layerOrSource":"layer:sha256:g7h8i9"},
    {"cveId":"CVE-2023-38545","packageName":"curl","installedVersion":"7.88.1-10","fixedVersion":"8.4.0-1","severity":"HIGH","scannerDescription":"SOCKS5 heap buffer overflow when curl is asked to pass a hostname to a proxy.","layerOrSource":"layer:sha256:g7h8i9"},
    {"cveId":"CVE-2022-0778","packageName":"openssl","installedVersion":"3.0.2-3","fixedVersion":"3.0.2-3ubuntu1","severity":"HIGH","scannerDescription":"Infinite loop in BN_mod_sqrt() when parsing an invalid DH parameter.","layerOrSource":"layer:sha256:j0k1l2"},
    {"cveId":"CVE-2024-21626","packageName":"runc","installedVersion":"1.1.7-1","fixedVersion":"1.1.12","severity":"HIGH","scannerDescription":"File descriptor leak allows container escape via leaked internal file descriptor.","layerOrSource":"layer:sha256:j0k1l2"}
  ]
}
```

---

## 3. Branchement réel (sans toucher au reste)

**L'adaptateur HTTP est déjà fourni** : `HttpScanFacade`
(`analysis/app/.../scan/HttpScanFacade.java`) appelle vos deux endpoints :

| Notre appel | Votre endpoint | Réponse |
|---|---|---|
| `getScanSummary(scanId)` | `GET {base}/contract/scans/{scanId}/summary` | `200` objet, `404` si inconnu |
| `getFindings(scanId)` | `GET {base}/contract/scans/{scanId}/findings` | `200` liste, `404` si inconnu |

Endpoints facultatifs exposés par le module scan (non utilisés par nous, utiles
au débogage) :

| Endpoint | Réponse |
|---|---|
| `GET {base}/contract/scans` | liste des résumés, du plus récent au plus ancien |
| `GET {base}/contract/scans/{scanId}` | résumé + champ `findings` dans un seul objet |
| `GET {base}/actuator/health` | santé, **sans jeton** |
| `GET {base}/swagger-ui.html` | Swagger, **sans jeton** |

Activation : renseigner la base URL (**elle contient `/api`**) dans un `.env`
(racine, `analysis/` ou `analysis/app/`) :

```
SCAN_MODULE_BASE_URL=http://<ip-tailscale>:8080/api
```

ou en argument JVM : `-Ddevguard.scan.base-url=http://<ip>:8080/api`.

### Valeurs de `status`

Le champ `status` du résumé vaut `PENDING` | `RUNNING` | `TERMINATED` |
`FAILED`. Nous le stockons tel quel dans le rapport **sans le valider** : seuls
`image`, `scannerVersion` et `scanDate` sont lus. Un scan `RUNNING` dont les
findings sont encore incomplets produirait donc un rapport partiel — le
déclenchement normal passe par Kafka, après la fin du scan.

### Authentification (exigée par le module scan)

Vos deux endpoints répondent désormais :

```
HTTP 401
{"error":"Missing or invalid X-Scanner-Token header"}
```

sans l'en-tête **`X-Scanner-Token`**. Le contrôle passe **avant** la recherche
du scan : c'est pourquoi un `scanId` inconnu répond aussi `401` sans jeton, et
`404` avec le bon.

Nous l'envoyons sur chaque requête dès que le jeton est configuré :

```
SCAN_MODULE_TOKEN=<valeur reçue en privé du module scan>
```

ou en argument JVM : `-Ddevguard.scan.token=<valeur>`. La valeur est lue
uniquement depuis l'environnement : jamais dans le code ni dans Git.

- Jeton absent ou refusé → `IllegalStateException("Module scan : HTTP 401 sur
  summary pour <id> - en-tete X-Scanner-Token absent ou refuse ; renseignez
  devguard.scan.token (SCAN_MODULE_TOKEN)")` → rapport `FAILED`.
- Côté module scan, le jeton est lu depuis `DEVGUARD_API_TOKEN` ; s'il change,
  seule notre variable d'environnement est à mettre à jour.

- Base URL vide → mode simulé (`MockScanFacade` en profil `mock`).
- Votre `404` (`{"error":"Scan introuvable","scanId":"…"}`) →
  `Optional.empty()` / liste vide (pas d'erreur chez nous).
- Un scan terminé **sans** vulnérabilité renvoie `[]`, jamais `404` → rapport
  `FAILED` « Aucun finding reçu ».
- Votre module hors ligne → `IllegalStateException("Module scan injoignable (…)")`
  et le rapport passe en `FAILED`.

Aucune modification dans `service-impl`, `ws-rest`, `dal-pdf`, ni frontend.

### Transport : HTTP (le gRPC n'est pas déployé)

Le module scan **n'expose pas** de service gRPC `devguard.scan.v1.ScanFacade`
et ce n'est pas prévu à court terme (réponse du 3 décembre 2026). Laissez donc
`SCAN_MODULE_GRPC_TARGET` **vide** : notre priorité de transports sélectionne
alors automatiquement l'adaptateur HTTP ci-dessus.

Notre contrat gRPC reste écrit (`GRPC_CONTRACT.md` §1) : si le module scan
l'active un jour, il reprendra le `.proto` tel quel et l'authentification se
fera par **metadata** `x-scanner-token` — à valider à ce moment-là.

- Délai par appel, si le gRPC était activé : `SCAN_MODULE_GRPC_DEADLINE_MS`
  (défaut `5000`).

---

## 4. Hors scope (ne pas fournir)

- **Contexte NVD** : géré côté analysis
  (`MockCveContextSource` en mock, `NvdCveContextAdapter` réel sinon).
  Le partenaire n'a rien à produire là-dessus.
- **IA / prompts / PDF / REST** : déjà branchés sur ce contrat.
