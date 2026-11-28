# DevGuard — Cahier des charges du module IA et rapport PDF

*Périmètre : de la notification de fin de scan jusqu'à la génération du rapport PDF*

Responsable : Med Amine Sdiri (Spring AI) — Projet de groupe DevGuard — Version 1.1 — Novembre 2026

> **Version 1.1 — alignement sur l'architecture Pyramid.** Mon service d'analyse IA devient le module Pyramid **`analysis`**, construit à partir du squelette fourni par l'encadrant (`pyramid-skeleton`). Changements principaux par rapport à la v1.0 : le résultat du scanner est lu **via la façade du module `scan`** (l'option A de la v1.0 est retenue et le mapper Clair sort de mon périmètre) ; toute dépendance d'infrastructure (Spring AI, NVD, cache, PDF, Kafka) passe par un **port** de `dal-api` et un **adaptateur** dédié ; une section 6 décrit l'anatomie du module et les règles de dépendance. Les points marqués **[Proposition]** restent à valider avec l'équipe et l'encadrant (section 11).

## 1. Objet et périmètre

### 1.1 Objet

Ce document spécifie la partie du projet DevGuard dont je suis responsable : le **module `analysis`**. Il couvre tout le traitement qui commence lorsque le module `scan` signale qu'un scan est terminé et se termine par la production du rapport PDF téléchargeable.

### 1.2 Ce qui est dans mon périmètre

- Réception de l'événement de fin de scan (consommateur `ws-messaging`) et déclenchement asynchrone de l'analyse.
- Lecture des findings normalisés du scan **via la façade publiée du module `scan`**.
- Extraction des CVE et préparation des requêtes de contexte.
- Récupération de contexte de sécurité (NVD, documentation, avis) et pipeline RAG avec Spring AI.
- Génération des explications, descriptions d'impact et recommandations de remédiation.
- Stockage de l'analyse générée et rattachement au scan (références étendues).
- Construction du rapport structuré et génération du PDF.
- Exposition de la façade `AnalysisFacade` et de ses endpoints REST (et gRPC éventuel).

### 1.3 Ce qui est hors de mon périmètre

- Soumission des images Docker, validation des entrées, exécution du scanner, **normalisation de sa sortie** et persistance des findings : module `scan` (membre cybersécurité).
- Infrastructure Kafka, topics, configuration du broker, messages en erreur (membre Kafka), dont j'utilise les adaptateurs de publication (`dal-messaging`) et dont je fournis les consommateurs (`ws-messaging`) en coordination avec lui.
- Implémentation du cache Caffeine (membre Caffeine) : j'en définis le **port** `CveMetadataCache`, le membre Caffeine implémente l'adaptateur `dal-cache`.
- Interface utilisateur et authentification de l'application.

### 1.4 Règles de conception

1. Le scanner détecte, l'IA explique : le LLM ne détecte ni n'invente jamais de vulnérabilité.
2. Toute explication est rattachée à un finding réel et à des sources récupérées.
3. Le rapport distingue clairement les données du scanner et l'interprétation de l'IA.
4. Si le contexte récupéré est insuffisant, le système l'indique plutôt que d'inventer.
5. Aucune génération IA ni génération PDF ne se fait dans le fil d'une requête HTTP ordinaire.
6. Règle de convergence Pyramid : chaque couche ne dépend que de l'interface de la couche inférieure ; mon module ne dépend d'un autre module que par son `service-api` ; mes entités et ma base ne sont jamais exposées à un autre module.

## 2. Position dans l'architecture

### 2.1 Étapes du traitement

| Étape | Composant | Responsable |
| --- | --- | --- |
| 1 | Soumission de l'image, création du scan, publication de la demande (module `scan`) | Cybersécurité / API |
| 2 | Exécution du scanner et normalisation du résultat (module `scan`, adaptateur `dal-scanner`) | Membre cybersécurité |
| 3 | Publication de « scan terminé » (module `scan`, `dal-messaging`) | Membre Kafka |
| **4** | **Réception de l'événement (`ws-messaging`) et analyse IA (RAG, Spring AI)** | **Moi** |
| **5** | **Construction du rapport et génération PDF** | **Moi** |
| 6 | Consultation du statut et du rapport par l'utilisateur | `ws-rest` de `scan` et de `analysis` |

Le découpage en modules est une proposition de travail à valider avec l'équipe.

### 2.2 Dépendances de mon module vis-à-vis des autres

| Je dépends de | Par quel contrat | Remarque |
| --- | --- | --- |
| Module `scan` | `ScanFacade` (`service-api` de `scan`) : résumé du scan et findings | Façade locale si co-déployé ; client gRPC (`service-grpc-cli` de `scan`) si processus distincts |
| Kafka | Ports d'événements de mon `dal-api` | Adaptateur `dal-messaging` du membre Kafka |
| Caffeine | Port `CveMetadataCache` | Adaptateur `dal-cache` du membre Caffeine |
| NVD, LLM, moteur PDF | Ports de mon `dal-api` | Adaptateurs que j'écris |

## 3. Entrées

### 3.1 Événement de fin de scan

Mon module est déclenché par un événement asynchrone indiquant qu'un scan est terminé. L'événement est une **notification légère** ; les données d'analyse sont lues via la façade du module `scan`.

| Champ | Description |
| --- | --- |
| scanId | Identifiant unique du scan |
| image | Référence de l'image Docker analysée (nom, tag, digest si disponible) |
| statut du scan | Terminé / échoué |
| horodatage | Date de fin du scan |

Le schéma exact de l'événement et son versionnement sont à convenir avec le membre Kafka et le membre cybersécurité. Il appartient au contrat publié du module `scan`.

### 3.2 Findings via la façade du module `scan` **[Proposition]**

L'**option A** de la v1.0 est retenue : la normalisation de la sortie du scanner est faite **dans le module `scan`**, dans son adaptateur de scanner (même principe que la conversion domaine ↔ JPA dans `dal-jpa`). Mon module ne voit jamais le format brut du scanner. Option B (je reçois le JSON brut et j'écris le mapper) est abandonnée : elle mettrait du code spécifique à Clair dans mon module et violerait la frontière entre modules.

Contrat attendu côté `scan` (DTO de `service-api`, à convenir avec le membre cybersécurité) :

- `getScanSummary(scanId)` : image, statut, version du scanner, dates.
- `getFindings(scanId)` : liste de findings normalisés (voir 3.3).

Le format réel de la sortie du scanner reste à vérifier sur une sortie concrète, mais c'est désormais une tâche du module `scan`.

### 3.3 Modèle interne

Les types de `scan` ne sont pas réutilisés comme entités de mon module : je conserve des **références étendues** (instantanés) dans mes propres entités `infra`.

| Objet | Champs principaux | Origine |
| --- | --- | --- |
| `FindingRef` | cveId, packageName, installedVersion, fixedVersion (peut être vide), severity, scannerDescription, layer / source | Copie des champs reçus via `ScanFacade` ; jamais complétés par le LLM |
| `ScanRef` | scanId, image, version du scanner, date de scan | Copie via `ScanFacade` |

### 3.4 Sources de connaissance externes

- National Vulnerability Database (NVD) : description, score CVSS, références.
- Avis de sécurité des distributions et éditeurs, documentation des paquets affectés.
- Accès uniquement via le port `CveContextSource` (adaptateur `dal-http`), protégé par retries et circuit breaker (voir section 8).

## 4. Sorties

| Sortie | Destinataire | Forme |
| --- | --- | --- |
| Analyse IA par vulnérabilité | Base de données du module (JPA) | Explication, impact, recommandations, sources utilisées, horodatage, modèle utilisé |
| Événement de fin d'analyse | Reste du système (asynchrone) | scanId, statut (analyse terminée / partielle / échouée), via le port `AnalysisEventPublisher` |
| Rapport structuré | API / utilisateur | Données du scan, findings, analyses IA, synthèse |
| Fichier PDF | Utilisateur (téléchargement) | Document généré à partir du rapport structuré |

### 4.1 Contenu de l'analyse IA pour chaque vulnérabilité

1. **Explication** : ce qu'est la vulnérabilité, en langage clair.
2. **Impact potentiel** : conséquences possibles, formulées prudemment et selon les sources.
3. **Recommandations de remédiation** : mise à jour de version, correctif, atténuation, quand les sources le permettent.
4. **Sources** : références réellement utilisées (identifiants CVE, liens, documents).
5. **Indicateur de confiance / complétude** : mention si le contexte était insuffisant.

### 4.2 Façade publiée `AnalysisFacade` **[Proposition]**

Contrat du module `analysis` dans son `service-api`. Il est indépendant de REST et de gRPC ; la correspondance protocolaire est dans `ws-*`. Les opérations longues sont **déclarées asynchrones** : elles accusent réception, le traitement se poursuit en arrière-plan et l'état est consultable.

```java
public interface AnalysisFacade {
    // asynchrone : accuse réception, le traitement continue en arrière-plan ; idempotent sur scanId
    AnalysisStatusView requestAnalysis(String scanId);

    // synchrones : lecture de l'état en base
    Optional<AnalysisStatusView> getStatus(String scanId);
    Optional<ReportView> getReport(String scanId);

    // PDF : généré en arrière-plan puis mis en cache, jamais dans le fil HTTP
    PdfStatusView requestReportPdf(String scanId);
    Optional<PdfDocumentView> getReportPdf(String scanId);
}
```

`AnalysisStatusView`, `ReportView`, `PdfStatusView` et `PdfDocumentView` sont des DTO de service définis dans `service-api`. Les noms sont indicatifs.

Endpoints REST de `ws-rest` (contexte `/api`, comme dans le squelette) : `GET /analyses/{scanId}`, `GET /reports/{scanId}`, `POST /reports/{scanId}/pdf`, `GET /reports/{scanId}/pdf`.

## 5. Exigences fonctionnelles

### 5.1 Réception et préparation

- **IA-1** Consommer de façon asynchrone les événements de fin de scan (`ws-messaging` → `AnalysisFacade.requestAnalysis`).
- **IA-2** Ignorer ou marquer comme échoué tout scan dont le résultat est invalide ou incomplet, sans bloquer les autres.
- **IA-3** Valider le contrat reçu via `ScanFacade` (champs obligatoires, valeurs de sévérité connues) avant de construire les références étendues.
- **IA-4** Dédoublonner les CVE d'un même scan et les regrouper par paquet.
- **IA-5** Garantir l'idempotence : un même événement reçu deux fois ne produit pas deux analyses (contrainte d'unicité sur `scanId`).

### 5.2 Récupération de contexte (RAG)

- **IA-6** Récupérer, pour chaque CVE, les métadonnées et la documentation pertinentes via `CveContextSource`.
- **IA-7** Utiliser le port `CveMetadataCache` avant tout appel externe (cache-aside orchestré par `service-impl`).
- **IA-8** Découper et indexer la documentation dans un magasin vectoriel pour la recherche sémantique, via le port `KnowledgeIndex` (choix technique à confirmer, voir section 11).
- **IA-9** Sélectionner les passages les plus pertinents pour chaque finding.

### 5.3 Génération

- **IA-10** Construire un prompt contenant le finding réel et le contexte récupéré, avec des consignes strictes : ne s'appuyer que sur le contexte fourni, dire explicitement quand l'information manque.
- **IA-11** Appeler le modèle via le port `LlmGateway`, implémenté avec Spring AI.
- **IA-12** Demander une sortie structurée (par exemple JSON avec champs explication, impact, recommandations) afin de pouvoir la valider.
- **IA-13** Valider la sortie : format correct, présence des champs, cohérence avec le CVE traité, références présentes dans le contexte fourni.
- **IA-14** Traiter les vulnérabilités par lots avec un parallélisme contrôlé (exécuteur borné), pour maîtriser coût, latence et limites du fournisseur.
- **IA-15** En cas d'échec de génération pour un finding, enregistrer le finding sans analyse IA plutôt que de faire échouer tout le rapport.

### 5.4 Rapport et PDF

- **IA-16** Assembler un rapport structuré : résumé du scan, répartition par sévérité, liste des vulnérabilités avec données du scanner et analyse IA.
- **IA-17** Séparer visuellement les données du scanner et le contenu généré par l'IA, avec une mention explicite du caractère généré.
- **IA-18** Générer le PDF de manière asynchrone ou à la demande avec mise en cache du fichier, sans bloquer le fil HTTP (port `ReportRenderer`).
- **IA-19** Exposer le téléchargement du PDF d'un scan terminé.
- **IA-20** Inclure dans le PDF la date, l'image analysée, la version du scanner et les sources citées.

### 5.5 Persistance et consultation

- **IA-21** Enregistrer les analyses et rapports pour consultation ultérieure, dans la base propre au module.
- **IA-22** Permettre de relire un rapport sans régénérer l'analyse.
- **IA-23** Exposer l'état de l'analyse (en attente, en cours, terminée, partielle, échouée).

## 6. Architecture du module (Pyramid)

### 6.1 Sous-projets et état dans le squelette

Le module est une copie du squelette dont les coordonnées Maven et les packages sont renommés (**[Proposition]** : `net.devguard.analysis.*`).

| Sous-projet | Contenu pour `analysis` | Dépend de | État dans le squelette |
| --- | --- | --- | --- |
| `infra` | Entités de domaine : analyse par vulnérabilité, rapport, références étendues, statuts, citations de sources | rien | Exemple à remplacer |
| `dal-api` | Ports (6.2) | `infra` | Exemple à remplacer |
| `dal-jpa` | Persistance des analyses, rapports, état, métadonnées PDF | `dal-api`, `infra` | Exemple à adapter |
| `dal-http` *(nouveau)* | Client NVD / documentation, avec Resilience4j | `dal-api`, `infra` | À créer |
| `dal-ai` *(nouveau)* | Spring AI : client LLM, embeddings, magasin vectoriel | `dal-api`, `infra` | À créer |
| `dal-cache` *(nouveau)* | Cache Caffeine | `dal-api`, `infra` | À créer — membre Caffeine |
| `dal-pdf` *(nouveau)* | Moteur de génération PDF | `dal-api`, `infra` | À créer |
| `dal-messaging` | Publication Kafka de « analyse terminée » | `dal-api` | Emplacement réservé, vide — membre Kafka |
| `service-api` | `AnalysisFacade` et DTO de service | `infra` | Exemple à remplacer |
| `service-impl` | Orchestration RAG, construction des prompts, validation, assemblage du rapport | `service-api`, `dal-api`, `service-api` de `scan` | Exemple à remplacer |
| `ws-rest` | Endpoints de statut, de rapport et de PDF | `service-api` | Exemple à remplacer |
| `ws-messaging` *(nouveau)* | Consommateur de « scan terminé », appelle la façade | `service-api` | À créer — avec le membre Kafka |
| `ws-grpc` | Exposition gRPC de la façade, si retenue | `service-api` | Emplacement réservé, sans `.proto` |
| `app` | Sélection des adaptateurs, configuration, Resilience4j, Logback, NAF | artefacts sélectionnés | Implémenté |

Les sous-projets d'adaptateurs ne sont ajoutés à `app` qu'une fois leur implémentation présente, comme le prescrit le squelette.

### 6.2 Ports de `dal-api` **[Proposition]**

| Port | Rôle | Adaptateur |
| --- | --- | --- |
| `AnalysisRepository`, `ReportRepository` | Persistance des analyses, rapports, PDF et états | `dal-jpa` |
| `CveContextSource` | Métadonnées et documentation CVE (NVD, avis) | `dal-http` |
| `CveMetadataCache` | Lecture / écriture du cache de métadonnées | `dal-cache` |
| `KnowledgeIndex` | Indexation et recherche sémantique de passages | `dal-ai` |
| `LlmGateway` | Génération structurée à partir d'un prompt | `dal-ai` |
| `ReportRenderer` | Rendu du rapport structuré en PDF | `dal-pdf` |
| `AnalysisEventPublisher` | Publication de « analyse terminée » | `dal-messaging` |

Le port `ScanFacade` n'est pas un port de DAL : c'est la façade publiée d'un autre module, appelée par `service-impl` ; elle est satisfaite en local ou par le client gRPC de `scan` selon l'assemblage.

### 6.3 Règles de dépendance

- `ws-*` appelle uniquement `service-api`.
- `service-impl` appelle les ressources externes uniquement via `dal-api`, et les autres modules uniquement via leur `service-api`.
- Les adaptateurs implémentent `dal-api` et ne se connaissent pas entre eux ; ils ne se rencontrent que dans `app`.
- Spring AI n'apparaît que dans `dal-ai` ; Kafka que dans `dal-messaging` et `ws-messaging` ; Caffeine que dans `dal-cache` ; la bibliothèque PDF que dans `dal-pdf`.
- Mon module ne dépend jamais de `service-impl`, d'un `dal-*` ou d'un `ws-*` du module `scan`, et n'accède jamais à sa base.

### 6.4 Tests d'architecture

`PyramidBoundaryTest` du squelette ne vérifie aujourd'hui que `ws.rest`, `service.impl`, `infra`, `service.api`, `dal.api` et `dal.jpa`. Je l'étends pour couvrir les nouveaux packages, notamment :

- `service.impl` ne dépend d'aucun package `dal.*` d'implémentation ni de `org.springframework.ai`, Kafka, Caffeine ou d'un client HTTP.
- `org.springframework.ai..` n'est utilisé que dans `..dal.ai..`.
- Aucun package de `analysis` ne dépend de `net.devguard.scan.service.impl`, `.dal` ou `.ws`.
- `infra`, `service.api` et `dal.api` ne dépendent d'aucune implémentation.

## 7. Utilisation des technologies imposées dans mon module

| Technologie | Usage dans le module `analysis` |
| --- | --- |
| Spring Boot | Socle du module (Spring Boot 3.3.5, Java 17, Maven, d'après le squelette) |
| Spring AI | Client LLM, abstraction du magasin vectoriel, composition des prompts, sorties structurées ; confiné à `dal-ai` |
| JPA | Persistance des analyses IA, rapports, état de traitement, métadonnées PDF ; `dal-jpa` |
| Servlet / REST | Endpoints de statut, de rapport et de téléchargement du PDF dans `ws-rest` (le contrôleur REST repose sur la couche Servlet) |
| gRPC | Usage retenu **[Proposition]** : appel de la façade du module `scan` (client `service-grpc-cli` de `scan`) quand les modules sont dans des processus distincts, et éventuelle exposition de `AnalysisFacade` par `ws-grpc`. Un contrat `.proto` partagé reste à définir avec l'équipe |
| Communication asynchrone | Consommation de « scan terminé » (`ws-messaging`) et publication de « analyse terminée » (`dal-messaging`), Kafka |
| Logback | Logs structurés avec `scanId` en contexte (MDC) ; le motif de log du squelette doit être adapté pour l'afficher ; aucun contenu sensible ni clé d'API dans les logs |
| Tests unitaires | Validation de sortie, construction de prompt, assemblage du rapport, logique de `service-impl` avec ports simulés |
| Tests d'intégration | Pipeline complet avec LLM et sources simulés, base de données, messagerie ; assemblage `app` |
| Circuit breaking | Sur les adaptateurs `dal-ai` (LLM) et `dal-http` (NVD), et sur l'appel distant à la façade de `scan` |
| Retries | Relance avec attente progressive sur les erreurs transitoires (délais, limites de débit), sur appels distants uniquement |
| Architecture Pyramid | Anatomie et règles de la section 6, vérifiées par Maven et ArchUnit |
| NAF | Présent à la bordure `app` dans le squelette (artefact `net.thevpc.nuts`, intégration Spring via `-Pnaf-spring`) ; usage réel dans mon module à définir à partir de la structure effective |

## 8. Résilience et gestion des erreurs

Les circuit breakers et retries courts (Resilience4j, politiques nommées dans `application.properties`, par exemple `nvd`, `llm`, `scanService`, sur le modèle de `remoteService` du squelette) protègent les **appels distants**. Ils ne portent pas les écritures JPA locales et ne remplacent pas la relance durable des messages, qui relève de Kafka.

| Situation | Comportement attendu |
| --- | --- |
| LLM indisponible ou lent | Retries puis circuit breaker ; le rapport est produit avec les données du scanner seules et marqué « analyse IA indisponible » |
| NVD indisponible | Utilisation du cache et de la documentation déjà indexée ; sinon génération limitée avec mention d'un contexte incomplet |
| Sortie du LLM invalide | Nouvelle tentative limitée ; en cas d'échec, finding conservé sans analyse |
| Module `scan` injoignable ou findings invalides | Analyse marquée échouée côté `analysis`, erreur journalisée, aucun impact sur les autres scans ; le message peut être rejoué (relance durable côté Kafka) |
| Événement dupliqué | Ignoré grâce à l'idempotence sur `scanId` |
| Échec de génération PDF | Rapport consultable en ligne ; nouvelle tentative possible |

Les messages en échec répété doivent être isolés (file de messages en erreur), en coordination avec le membre Kafka.

## 9. Exigences non fonctionnelles

- **Performance :** la génération IA et le PDF ne s'exécutent jamais dans le fil de la requête HTTP. Cible globale du projet : test JMeter d'environ 1000 utilisateurs concurrents, sachant que ce test portera surtout sur les endpoints REST ; le LLM sera simulé par un adaptateur de test du port `LlmGateway` pour ne pas mesurer un fournisseur externe.
- **Coût et débit du LLM :** limiter le nombre d'appels (regroupement par CVE unique, réutilisation d'analyses déjà générées pour un même CVE et un même paquet), parallélisme borné.
- **Exactitude :** aucune affirmation de sécurité sans source ; formulation prudente de l'impact.
- **Sécurité :** clés d'API en variables d'environnement, jamais dans le code ni les logs ; contenu issu de l'image ou de descriptions externes traité comme non fiable (risque d'injection de prompt) ; échappement correct dans le PDF.
- **Testabilité :** tous les ports sont injectables, ce qui permet de simuler LLM, sources externes, cache, messagerie et façade du module `scan`.
- **Maintenabilité :** modèle de prompt versionné ; fournisseur de LLM remplaçable en changeant l'adaptateur `dal-ai` ; frontières imposées par le build.
- **Autonomie des données :** base de données propre au module, accessible uniquement par `dal-jpa`.

## 10. Plan de tests

### 10.1 Tests unitaires

- Validation du contrat reçu via `ScanFacade` (cas normal, champs manquants, aucun CVE), avec une façade simulée.
- Dédoublonnage et regroupement des findings.
- Construction de prompt : présence du finding et du contexte, consignes anti-invention.
- Validation de la sortie du LLM (valide, JSON cassé, référence absente du contexte).
- Cache-aside : cache hit, cache miss puis mise en cache.
- Assemblage du rapport et répartition par sévérité.

### 10.2 Tests d'intégration

- Événement de fin de scan → analyse → enregistrement en base → événement de fin d'analyse.
- Idempotence sur événement dupliqué.
- Comportement lorsque le LLM, NVD ou la façade de `scan` échoue (retries, circuit breaker ouvert).
- Génération du PDF et vérification de son contenu de base.
- Assemblage `app` : l'adaptateur sélectionné pour chaque port est bien celui câblé (sur le modèle de `SkeletonApplicationTest`).

### 10.3 Tests d'architecture

- `PyramidBoundaryTest` étendu (6.4) : doit réussir à chaque build.

### 10.4 Évaluation de la qualité IA

- Jeu d'échantillons de CVE connus avec réponses attendues vérifiées à la main.
- Contrôle manuel : absence de vulnérabilité inventée, cohérence des remédiations avec les versions corrigées rapportées par le scanner.

## 11. Points à décider ou vérifier

Ces éléments ne sont pas établis et ne doivent pas être présentés comme réalisés.

**Propositions de cette version :**

- Module `analysis` distinct du module `scan`, avec option A (normalisation dans `scan`).
- Notification légère + lecture des findings via `ScanFacade`.
- `AnalysisFacade` et ses endpoints (noms et signatures indicatifs).
- Nouveaux emplacements `dal-http`, `dal-ai`, `dal-cache`, `dal-pdf`, `ws-messaging`, et séparation publication (`dal-messaging`) / consommation (`ws-messaging`).
- Rôle de gRPC (appel de façade entre modules séparés).
- Packages `net.devguard.analysis.*`.

**Toujours ouverts :**

- Contrat exact de `ScanFacade` et schéma de l'événement « scan terminé ».
- Fournisseur de LLM et modèle utilisés avec Spring AI.
- Magasin vectoriel / embeddings pour le RAG (par exemple un magasin en mémoire pour commencer, ou une base avec extension vectorielle) et mode d'alimentation en documentation.
- Bibliothèque de génération PDF et lieu de stockage des fichiers générés (base ou système de fichiers).
- Technologie et schéma de base de données (H2 en développement seulement dans le squelette ; PostgreSQL à confirmer).
- Interface exacte du port `CveMetadataCache` convenue avec le membre Caffeine.
- Contrat `.proto` gRPC et responsable de `ws-grpc` / `service-grpc-cli`.
- Rôle réel de NAF dans mon module (le document `NAF_INTEGRATION.md` cité par le README du squelette n'est pas dans le dépôt).
- Composition du statut global scan + analyse.

## 12. Livrables

- Module `analysis` fonctionnel de bout en bout, de l'événement de fin de scan au PDF, conforme à l'anatomie du squelette.
- Contrats d'interface documentés : façade `AnalysisFacade`, événements, API REST, éventuel contrat gRPC.
- Modèles de prompt versionnés.
- Tests unitaires, d'intégration et d'architecture.
- Jeu d'évaluation de la qualité des analyses.
- Documentation de ma partie pour le rapport de projet (incluant Pyramid et NAF).

## 13. Critères d'acceptation

1. À la réception d'un événement de fin de scan valide, une analyse est produite pour chaque CVE détectée par le scanner.
2. Aucune vulnérabilité absente de la sortie du scanner n'apparaît dans le rapport.
3. Chaque explication cite des sources provenant du contexte récupéré.
4. Le rapport distingue clairement données du scanner et contenu généré par l'IA.
5. Le PDF est téléchargeable pour tout scan analysé, avec un contenu complet et lisible.
6. Une panne du LLM ou de NVD ne bloque pas le système : le rapport est produit en mode dégradé.
7. Un événement dupliqué ne crée pas de doublon.
8. Chaque technologie imposée utilisée dans mon module est démontrée et documentée.
9. Le build réussit avec les tests d'architecture étendus : aucune dépendance interdite entre couches ou entre modules.
10. Mon module ne lit que la façade publiée du module `scan` et n'accède jamais à sa base ; changer de fournisseur de LLM, de cache ou de moteur PDF ne demande de modifier que l'adaptateur concerné et l'assemblage `app`.
