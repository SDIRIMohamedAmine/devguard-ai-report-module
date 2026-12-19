# Contrat Kafka du module `analysis`

Deux topics, dans les deux sens. **Tant que ces formats sont respectés, rien
d'autre ne change** côté `analysis` — ni le REST, ni le scan, ni le frontend.

Fichiers source :
- entrée : `analysis/ws-messaging/.../ScanCompletedConsumer.java`
- sortie : `analysis/dal-messaging/.../KafkaAnalysisEventAdapter.java`

---

## Vue d'ensemble

```
Module D (scan)                                  Module B (analysis)
        │                                                ▲
        │  topic "scan-completed"                        │  topic "analysis-completed"
        └───────────────────────────────────────────────►│
                                                         │
   payload: {"scanId":"scan-007"}                        │  payload: {"scanId":"scan-007",
                                                          │            "status":"COMPLETED",
                                                          │            "timestamp":"2026-…Z"}
```

| Sens | Topic (défaut) | Clé du message | Consommateur / producteur |
|---|---|---|---|
| entrée | `scan-completed` | libre | `analysis-group` (nous) |
| sortie | `analysis-completed` | `scanId` | à définir par le récepteur |

---

## 1. Entrée — « scan terminé »

**Topic** : `devguard.kafka.topic.scan-completed` (défaut `scan-completed`)
**Group id** : `devguard.kafka.group.analysis` (défaut `analysis-group`)

### Payload

Reconnu dans cet ordre :

1. **JSON contenant `scanId`** (recommandé) :

   ```json
   { "scanId": "scan-007" }
   ```

   Toute autre champ est ignoré — nous ne lisons que `scanId`.

2. **La chaîne brute de l'identifiant** (toléré) : si le payload ne contient
   pas `"scanId"`, l'entier du message est pris comme identifiant.

Payload vide, `null`, ou sans identifiant exploitable → **`log.warn` et
abandon du message** (aucune exception, donc aucun rejeu).

### Comportement

- `scanId` valide → `AnalysisFacade.requestAnalysis(scanId)` ;
- **idempotence** : un rapport déjà `COMPLETED` n'est **pas** relancé ; un
  rapport `FAILED` **peut** être relancé (retry autorisé) ;
- exception pendant le déclenchement → `log.error` puis **rethrow** : Kafka
  rejeuera le message (les doublons sont absorbés par l'idempotence).

### Ce que nous n'attendons pas

Aucun autre champ n'est requis (`image`, `findings`, `status`…). Le scan est
relu **depuis vos endpoints HTTP** via `GET {base}/contract/scans/{scanId}/summary`
et `/findings` — voir `CLAIR_CONTRACT.md`.

---

## 2. Sortie — « analyse terminée »

**Topic** : `devguard.kafka.topic.analysis-completed` (défaut `analysis-completed`)
**Clé** : `scanId` (partitionnement stable par scan)

### Payload

```json
{
  "scanId": "scan-007",
  "status": "COMPLETED",
  "timestamp": "2026-12-02T14:32:35.123Z"
}
```

| Champ | Type | Valeurs |
|---|---|---|
| `scanId` | string | identifiant du scan, identique à la clé |
| `status` | string | `COMPLETED` \| `PARTIAL` \| `FAILED` |
| `timestamp` | string | instant ISO-8601 UTC (`Instant.now()`) |

### Signification des statuts

| `status` | Signification |
|---|---|
| `COMPLETED` | Rapport généré, chaque finding dispose d'une explication IA exploitable. |
| `PARTIAL` | Rapport généré, mais certains findings sans contexte IA (texte du scanner seul). |
| `FAILED`   | Analyse en échec : scan injoignable, `404`, LLM/IA indisponible… |

Publication **asynchrone** : `KafkaTemplate.send(...)` avec log d'échec — une
publication ratée n'annule pas le rapport, elle est journalisée.

---

## 3. Configuration

| Variable d'environnement | Propriété | Défaut |
|---|---|---|
| `KAFKA_BOOTSTRAP_SERVERS` | `spring.kafka.bootstrap-servers` | `localhost:9092` |
| — | `devguard.kafka.topic.scan-completed` | `scan-completed` |
| — | `devguard.kafka.topic.analysis-completed` | `analysis-completed` |
| — | `devguard.kafka.group.analysis` | `analysis-group` |

Les deux topics et le group sont des propriétés Spring : surchargeables par
`-D` ou par un fichier `application-*.properties`, sans rebuild.

---

## 4. Profil `mock` (défaut)

Profil actif par défaut : `spring.profiles.active=mock`.

- **Entrée** : le consommateur Kafka reste déclaré ; sans broker, il ne reçoit
  rien (et ne bloque pas le démarrage de l'application).
- **Sortie** : `KafkaAnalysisEventAdapter` est exclu du profil `mock`
  (`@Profile("!mock")`) et remplacé par `MockMessagingConfig`, qui écrit :

  ```
  [MOCK] Événement analyse terminée : scanId=…, status=…
  ```

**Aucun broker n'est requis** pour développer, tester ou démontrer.

---

## 5. Hors scope

- **Le REST ne dépend pas de Kafka** : `POST /api/analyses/{scanId}` déclenche
  la même façade, donc Kafka est un déclencheur parmi deux, jamais une
  obligation.
- **Aucune clé d'API, aucun `Authorization`** sur les topics : l'isolation est
  réseau (Kafka n'est exposé que sur le réseau du projet).
- **Pas de schéma registry** : payloads JSON bruts, ajout de champs toléré.
