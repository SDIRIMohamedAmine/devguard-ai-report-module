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
            String status            // ex. "TERMINATED"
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
  → erreur `400 Scan introuvable`.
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

Le mock est `@Profile("mock")` dans :
`analysis/app/.../mock/MockScanFacade.java`

Pour passer à Clair :
1. Écrire une classe `ClairScanFacade implements ScanFacadePort`
   (parse la sortie Clair → ces records).
2. La mettre `@Profile("clair")` (ou `!mock`).
3. Lancer avec `--spring.profiles.active=clair` (ou mock+clair selon besoin).

Aucune modification dans `service-impl`, `ws-rest`, `dal-pdf`, ni frontend.

---

## 4. Hors scope (ne pas fournir)

- **Contexte NVD** : géré côté analysis
  (`MockCveContextSource` en mock, `NvdCveContextAdapter` réel sinon).
  Le partenaire n'a rien à produire là-dessus.
- **IA / prompts / PDF / REST** : déjà branchés sur ce contrat.
