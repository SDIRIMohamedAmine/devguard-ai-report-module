# Réponse → Module B (`analysis`)

**De :** Module D (`scan` : Trivy)
**À :** Med Amine Sdiri — Module B
**Objet :** réponse au handoff `01-module-scan.md` du 2 décembre 2026
**Date :** 3 décembre 2026

---

## En bref

| Point | Réponse |
|---|---|
| 1. Jeton `X-Scanner-Token` | Envoyé **en privé, séparément** (pas dans ce fichier). À mettre dans `SCAN_MODULE_TOKEN`. |
| 2. Endpoints de contrat | **Confirmés**, chemins exacts ci-dessous, réponses réelles jointes. |
| 3. gRPC | **Pas de serveur gRPC côté scan.** On reste en HTTP : laisse `devguard.scan.grpc-target` vide. |
| 4. `scanId` réel | Récupérable avec `GET {base}/contract/scans` ; je t'en envoie un dès qu'un vrai scan Trivy est terminé. |

Rien à changer dans ton code : `SCAN_MODULE_BASE_URL` + `SCAN_MODULE_TOKEN` suffisent.

---

## 1. Le jeton `X-Scanner-Token`

- Tous les endpoints de données sous `/api/*` exigent l'en-tête `X-Scanner-Token`.
  Sans lui, ou avec une mauvaise valeur, la réponse est :
  ```
  HTTP 401
  {"error":"Missing or invalid X-Scanner-Token header"}
  ```
- Le contrôle du jeton passe **avant** la recherche du scan : c'est pour ça que
  tu avais aussi `401` sur des `scanId` inconnus. Avec le bon jeton, un scan
  inconnu répond bien `404` (voir §2).
- La valeur t'est transmise **par message privé**. Elle n'apparaît dans aucun
  fichier, dépôt Git ou document partagé. Garde-la de ton côté en variable
  d'environnement uniquement, comme prévu :
  ```
  SCAN_MODULE_TOKEN=<valeur reçue en privé>
  ```
- Côté Module D, elle est lue depuis la variable `DEVGUARD_API_TOKEN`. Si elle
  change un jour, je te préviens et tu n'as qu'à mettre à jour ta variable.

---

## 2. Endpoints de contrat : confirmés

Base : `http://100.107.155.89:8080/api`

| Ton appel | Mon endpoint | Réponse |
|---|---|---|
| `getScanSummary(scanId)` | `GET {base}/contract/scans/{scanId}/summary` | `200` objet résumé, `404` si inconnu |
| `getFindings(scanId)` | `GET {base}/contract/scans/{scanId}/findings` | `200` liste de findings, `404` si inconnu |

Endpoints en plus (facultatifs) :

| Endpoint | Réponse |
|---|---|
| `GET {base}/contract/scans` | Liste des résumés, du plus récent au plus ancien (pour trouver un `scanId`) |
| `GET {base}/contract/scans/{scanId}` | Résumé + champ `findings` dans un seul objet |

### Réponse exemple : `summary`

Capturée sur une vraie instance du Module D (scanner de simulation hors ligne) :

```json
{
  "scanId": "scan-001",
  "image": "nginx:1.24",
  "scannerVersion": "DevGuard Stub 1.0",
  "scanDate": "2026-12-03T11:42:06Z",
  "status": "TERMINATED"
}
```

Avec le vrai scanner, `scannerVersion` vaut `"Trivy <version>"` (par ex. `"Trivy 0.76.2"`).

- `scanId` : chaîne au format `scan-NNN`.
- `scanDate` : ISO-8601 UTC, suffixe `Z`.
- `status` : `PENDING` | `RUNNING` | `TERMINATED` | `FAILED`.

### Réponse exemple : `findings`

```json
[
  {
    "cveId": "CVE-2024-8416",
    "packageName": "openssl",
    "installedVersion": "1.1.1f",
    "fixedVersion": null,
    "severity": "CRITICAL",
    "scannerDescription": "Simulated CRITICAL vulnerability in openssl reported by the offline scanner stub.",
    "layerOrSource": "layer:sha256:4a84c9"
  },
  {
    "cveId": "CVE-2024-7463",
    "packageName": "curl",
    "installedVersion": "7.68.0",
    "fixedVersion": "7.68.0-patched",
    "severity": "HIGH",
    "scannerDescription": "Simulated HIGH vulnerability in curl reported by the offline scanner stub.",
    "layerOrSource": "layer:sha256:2ec62c"
  }
]
```

- Exactement les 7 champs de `CLAIR_CONTRACT.md` §1, dans le même ordre.
- `fixedVersion` est `null` quand aucun correctif n'est connu.
- `severity` : `CRITICAL` | `HIGH` | `MEDIUM` | `LOW` | `UNKNOWN`.
- Les findings sont dans l'ordre où le scanner les a rapportés.
- Un scan terminé sans vulnérabilité renvoie `[]` (pas `404`).

### Scan inconnu

```
HTTP 404
{"error":"Scan introuvable","scanId":"scan-999"}
```

Même réponse pour `/summary` et `/findings` : tu peux le traiter comme « scan inconnu », pas comme une erreur.

### Racine, `/health`, `/swagger`

Le `404` était normal : tout est sous `/api`, et les chemins sont différents.

| Besoin | URL |
|---|---|
| Santé | `http://100.107.155.89:8080/api/actuator/health` (sans jeton) |
| Swagger | `http://100.107.155.89:8080/api/swagger-ui.html` (sans jeton) |

---

## 3. gRPC : on reste en HTTP

- Le Module D **n'expose pas** de service `devguard.scan.v1.ScanFacade` aujourd'hui, et ce n'est pas prévu pour l'instant.
- Chaque module tourne sur sa propre machine et communique via Tailscale. HTTP + `X-Scanner-Token` couvre déjà ce cas.
- Donc : **laisse `devguard.scan.grpc-target` vide**. Ton adaptateur HTTP sera utilisé, selon ta propre priorité de transports. Tu peux clôturer le point.
- Si on passe un jour au gRPC, je reprendrai ton `.proto` tel quel. L'authentification passerait alors par une metadata `x-scanner-token`, à valider ensemble à ce moment-là.

---

## 4. `scanId` réel pour le bout-en-bout

- Les vrais scans sont lancés par le Module A (via Kafka). Chaque scan terminé apparaît dans `GET {base}/contract/scans`.
- Je t'envoie un `scanId` réel (scan Trivy terminé) dès qu'il est disponible. Tu peux aussi le prendre directement dans cette liste une fois le jeton configuré.
- Envoie-moi ensuite le résultat de l'analyse, le rapport et le PDF : je vérifie que les vulnérabilités correspondent à celles du scan.

---

## Test rapide de ton côté

Une fois le jeton reçu (PowerShell) :

```powershell
$h = @{ "X-Scanner-Token" = $env:SCAN_MODULE_TOKEN }
Invoke-RestMethod http://100.107.155.89:8080/api/contract/scans -Headers $h
Invoke-RestMethod http://100.107.155.89:8080/api/contract/scans/scan-001/summary -Headers $h
```

Avec `curl` :

```bash
curl -H "X-Scanner-Token: $SCAN_MODULE_TOKEN" http://100.107.155.89:8080/api/contract/scans
```

**Si tu n'as pas de réponse du tout** (timeout, pas de 401), c'est que le Module D n'est pas démarré à ce moment-là ou que le port 8080 n'est pas encore ouvert. Préviens-moi et je vérifie.
