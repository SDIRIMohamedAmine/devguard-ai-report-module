# Handoff → Membre Kafka (communication asynchrone)

**À :** responsable de la ligne §9 « Kafka et communication asynchrone »
**De :** Med Amine Sdiri — Module B (`analysis` : IA + rapport)
**Date :** 2 décembre 2026 — **non bloquant**

---

## Ce que j'ai déjà (prêt, sans broker)

Les deux côtés du contrat sont implémentés de mon côté ; il manque seulement
l'infrastructure, qui est chez toi.

| Sens | Classe | Détail |
|---|---|---|
| **Entrée** (scan terminé) | `analysis/ws-messaging/.../ScanCompletedConsumer.java` | `@KafkaListener` sur `scan-completed`, group `analysis-group` |
| **Sortie** (analyse terminée) | `analysis/dal-messaging/.../KafkaAnalysisEventAdapter.java` | publie sur `analysis-completed`, clé = `scanId` |

**Payload attendu à l'entrée** (reconnu dans cet ordre) :

```json
{ "scanId": "scan-007" }
```

ou, en secours, la chaîne brute de l'identifiant. Autres champs ignorés — je
relis ensuite le scan sur tes endpoints HTTP (`CLAIR_CONTRACT.md`). Payload
vide ou sans identifiant → `log.warn` et abandon du message (pas d'exception,
donc pas de rejeu).

**Payload envoyé à la sortie** :

```json
{ "scanId": "scan-007", "status": "COMPLETED", "timestamp": "2026-12-02T14:32:35.123Z" }
```

`status` ∈ `COMPLETED | PARTIAL | FAILED`.

**Comportement** : idempotence côté façade (un rapport `COMPLETED` n'est pas
relancé, un `FAILED` oui) ; exception pendant le déclenchement → rethrow, donc
rejeu par Kafka — les doublons sont absorbés.

**Par défaut tout est éteint** : le profil `mock` est actif au démarrage, et
désactive le producteur (`@Profile("!mock")`) et le consommateur. Sans broker,
rien ne casse et l'application démarre.

---

## Ce que je te demande

### 1. L'adresse du broker

```properties
spring.kafka.bootstrap-servers=${KAFKA_BOOTSTRAP_SERVERS:localhost:9092}
```

Donne-moi l'adresse réelle (Tailscale ?) pour l'intégration. Je ne change rien
d'autre.

### 2. La création des deux topics

| Topic | Sens | Producteur | Consommateur |
|---|---|---|---|
| `scan-completed` | entrée | vous | moi, group `analysis-group` |
| `analysis-completed` | sortie | moi | à définir par le récepteur |

Dites-moi si vous les créez avec un nombre de partitions / un facteur de
réplication particulier — de mon côté les noms sont des propriétés Spring
(`devguard.kafka.topic.*`), donc surchargeables sans rebuild.

### 3. La file d'erreur — **responsabilité §7.4**

Le cahier met explicitement *« gestion des messages en erreur (file de messages
en erreur), responsabilité du membre Kafka »*. Mon consommateur rethrow pour
que Kafka retraite ; je n'ai donc **pas** de logique DLQ.

- Quel est le mécanisme retenu (topic `-DLT`, `DefaultErrorHandler` +
  `DeadLetterPublishingRecoverer`, retry topic…) ?
- Veux-tu que je configure mon `ErrorHandler` d'un côté, ou tu te charges de
  tout côté broker ?
- Combien de rejeux avant la file d'erreur ?

### 4. Découplage des ids

Je n'ai **aucun lookup** vers ta base : je ne connais que `scanId`. Si le
module scan publie un identifiant différent de celui que je lis sur ses
endpoints, donne-moi la règle de correspondance.

---

## Comment tester de ton côté

```powershell
# 1. broker joignable sur KAFKA_BOOTSTRAP_SERVERS
# 2. sans le profil mock :
cd analysis
mvn -pl app spring-boot:run "-Dspring-boot.run.arguments=--spring.profiles.active="
# 3. publier sur scan-completed :
#    {"scanId":"scan-001"}
# 4. observer le consommateur, puis le topic analysis-completed
```

---

## Références

- `KAFKA_CONTRACT.md` — le contrat complet des deux topics (c'est le document
  à relire en premier)
- `CLAIR_CONTRACT.md` §1 — pourquoi je n'ai besoin que du `scanId`
- `PROJECT_GUIDE.md` §4.8 / §4.12 — pourquoi la publication est en `dal-*` et
  la consommation en `ws-*` (règle Pyramid assumée, §6.3)

**Aucune de mes classes n'a besoin d'être modifiée** quand tu as le broker :
seules les variables d'environnement changent.
