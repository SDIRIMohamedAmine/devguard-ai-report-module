# Handoff → Module D (cybersécurité / intégration du scan)

**À :** responsable de la ligne §9 « Cybersécurité et intégration du scan » et
« Soumission et API du module `scan` »
**De :** Med Amine Sdiri — Module B (`analysis` : IA + rapport)
**Date :** 2 décembre 2026 — **bloquant pour moi**

---

## Ce que j'ai déjà (prêt, testé)

Côté `analysis`, tout est en place pour te lire :

| Élément | Où |
|---|---|
| Adaptateur HTTP vers tes endpoints | `analysis/app/.../scan/HttpScanFacade.java` |
| Envoi de `X-Scanner-Token` sur chaque requête | idem, + `devguard.scan.token` |
| Adaptateur gRPC (si on passe en processus distincts) | `analysis/app/.../scan/GrpcScanFacade.java` |
| Client gRPC (canal, deadline 5 s, mapping des statuts) | `analysis/service-grpc-cli/.../ScanFacadeGrpcClient.java` |
| Contrat `.proto` de ta façade | `analysis/service-grpc-cli/src/main/proto/devguard/scan/v1/scan_facade.proto` |
| Contrats détaillés | `CLAIR_CONTRACT.md`, `GRPC_CONTRACT.md` |

Tests verts : 9 sur l'adaptateur HTTP (dont l'envoi du jeton et le message
d'erreur en cas de 401), 6 sur le client gRPC, 4 sur la traduction proto.

**Priorité des transports** (configurée, pas de rebuild nécessaire) :
`devguard.scan.grpc-target` renseigné → gRPC ; sinon `devguard.scan.base-url` →
HTTP ; sinon mode simulé.

---

## Ce que je te demande

### 1. La valeur du `X-Scanner-Token` — **bloquant**

Tous tes endpoints `/api/*` répondent :

```
HTTP 401
{"error":"Missing or invalid X-Scanner-Token header"}
```

y compris sur des `scanId` inconnus. Je ne peux donc tester **aucun scan réel**
— je tombe en `FAILED` avant même d'avoir une réponse.

Je n'ai jamais eu cette valeur et elle n'est pas devinable. Donne-la moi (ou
dis-moi comment l'obtenir) ; je la place dans `SCAN_MODULE_TOKEN` (ou
`-Ddevguard.scan.token=…`), jamais en dur dans le code.

### 2. Confirmation des endpoints de contrat — **bloquant**

J'appelle (base = `http://100.107.155.89:8080/api`) :

| Mon appel | Ton endpoint |
|---|---|
| `getScanSummary(scanId)` | `GET {base}/contract/scans/{scanId}/summary` |
| `getFindings(scanId)` | `GET {base}/contract/scans/{scanId}/findings` |

- Est-ce bien ces deux chemins ?
- Envoie-moi **une réponse exemple** de chacun (même avec un faux scan) : je
  peux alors figer mon parsing sans attendre le jeton.
- Ta racine, `/health` et `/swagger` renvoient 404 — je ne les utilise pas,
  c'est info seulement.

Attendu de mon côté (contrat `CLAIR_CONTRACT.md` §1) :

```json
{ "scanId": "…", "image": "nginx:1.24", "scannerVersion": "Clair 4.7.4",
  "scanDate": "2026-11-17T10:00:00Z", "status": "TERMINATED" }
```

et une liste de findings avec `cveId`, `packageName`, `installedVersion`,
`fixedVersion` (nullable), `severity`, `scannerDescription`, `layerOrSource`.
Un `404` de ta part = « scan inconnu » chez moi, ce n'est pas une erreur.

### 3. Le serveur gRPC côté scan — à trancher

La §9 propose : *« serveur côté `scan`, client utilisé par `analysis` »*.
**Le client est fait** (`service-grpc-cli`, `.proto` ci-dessus, défaut
`host:9090`, canal en clair).

- Exposes-tu déjà un service `devguard.scan.v1.ScanFacade` ?
- Si oui : sur quel `host:port` ? en clair ou TLS ?
- Si tu exiges une authentification en gRPC : **quelle metadata ?** (mon
  client n'en envoie aucune pour l'instant ; `X-Scanner-Token` est un en-tête
  HTTP, il n'existe pas en gRPC.)
- Si non : on reste en HTTP, ce qui marche très bien en co-déploiement — dis-le
  simplement et je clôture le point.

Si tu préfères écrire le `.proto` de ton côté : garde les noms ci-dessus, ou
envoie-moi le tien et je m'aligne.

### 4. Un vrai `scanId` pour l'intégration de bout en bout

Dès que le jeton circule, envoie-moi un identifiant de scan réel : je lance
l'analyse, le rapport et le PDF dessus, et je te renvoie le résultat.

---

## Comment me tester de ton côté

Je tourne sur `100.103.179.38` :

```powershell
cd analysis
mvn -pl app spring-boot:run        # port 8080, profil mock par défaut
```

Une fois ton jeton et ta base URL dans un `.env` :

```
SCAN_MODULE_BASE_URL=http://100.107.155.89:8080/api
SCAN_MODULE_TOKEN=<ta valeur>
```

puis `POST /api/analyses/<ton-scanId>` sur mon API. Tu peux aussi appeler
directement `GET /api/contract/scans/…` depuis ta machine avec ton propre
en-tête pour vérifier que ça répond 200.

---

## Références

- `CLAIR_CONTRACT.md` — le contrat exact que tu dois satisfaire (§1 les
  champs, §3 le branchement et l'authentification)
- `GRPC_CONTRACT.md` §1 — le contrat gRPC, si on passe en processus distincts
- `PROJECT_GUIDE.md` §4.10 (`ScanFacadePort`) — comment je consomme ta façade

**Aucune modification n'est nécessaire chez moi** quand tu réponds : je
renseigne deux variables d'environnement et tout se branche.
