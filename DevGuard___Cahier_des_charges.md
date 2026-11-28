# DevGuard — Cahier des charges

*Plateforme d'analyse de vulnérabilités d'images Docker assistée par IA*

Projet de groupe — équipe de 4 étudiants ingénieurs — Version 1.1 — Novembre 2026

> **Version 1.1 — alignement sur l'architecture Pyramid.** L'encadrant impose l'architecture Pyramid (livre blanc de T. Ben Salah, v1.0, 2026) et fournit un squelette de module (`pyramid-skeleton`). Cette version remplace la décomposition « services » de la v1.0 par une décomposition en **modules Pyramid** (section 6), redistribue les responsabilités sur les sous-projets du squelette (section 9) et met à jour les points ouverts (section 11). Les exigences fonctionnelles et non fonctionnelles sont inchangées, sauf mention explicite.
>
> Les éléments marqués **[Proposition]** sont des choix d'architecture proposés, non encore validés par l'équipe ni par l'encadrant. Ils sont regroupés en section 11.

## 1. Présentation du projet

### 1.1 Contexte

DevGuard est un projet universitaire de génie logiciel réalisé par une équipe de quatre étudiants ingénieurs. Il s'agit d'une plateforme d'analyse de sécurité d'images Docker qui combine des outils de scan de vulnérabilités classiques avec une analyse par intelligence artificielle.

Le projet a aussi une finalité pédagogique : démontrer la maîtrise d'un ensemble de technologies et de concepts imposés par l'encadrant (Spring, JPA, Servlet, REST, gRPC, communication asynchrone, Logback, tests, circuit breaking, retries, architecture Pyramid, NAF).

### 1.2 Objectifs

- Permettre à un utilisateur de soumettre une image Docker et d'obtenir un rapport de vulnérabilités structuré.
- Traiter les scans de manière asynchrone, sans bloquer la requête HTTP de l'utilisateur.
- Enrichir les résultats du scanner avec des explications et des recommandations de remédiation générées par IA (approche RAG avec Spring AI), fondées sur des sources de sécurité fiables.
- Proposer un rapport consultable en ligne et téléchargeable en PDF.
- Concevoir une architecture modulaire, résiliente et scalable, conforme à l'architecture Pyramid, évaluée par un test de charge JMeter (cible : environ 1000 utilisateurs concurrents).

### 1.3 Positionnement

DevGuard ne remplace pas les scanners existants. Il offre un flux de travail unifié qui associe leur capacité de détection à des explications contextuelles et à des conseils actionnables.

### 1.4 Périmètre

**Inclus :** soumission d'images Docker, scan asynchrone, normalisation des résultats, enrichissement par des sources de sécurité, analyse IA (RAG), rapport consultable et export PDF, persistance des scans.

**Exclus :** la détection de vulnérabilités par le LLM lui-même, le remplacement d'un scanner professionnel, la correction automatique des images.

## 2. Principes de conception fondamentaux

Quatre règles structurent tout le projet :

1. **Le scanner détecte, l'IA explique.** Le LLM n'invente jamais de vulnérabilité et ne joue pas le rôle de moteur de détection.
2. **Distinction nette des sources.** Le rapport sépare ce qui est rapporté directement par le scanner de ce qui est une interprétation générée par l'IA.
3. **Traçabilité.** Chaque explication générée est rattachée aux findings du scanner et aux documents récupérés qui l'ont nourrie.
4. **Les frontières d'architecture sont vérifiées par le build.** Les règles de dépendance Pyramid (section 6) sont contrôlées par des dépendances Maven et des tests d'architecture (ArchUnit), pas seulement par convention.

## 3. Acteurs

| Acteur | Rôle |
| --- | --- |
| Utilisateur | Soumet une image Docker, suit l'avancement du scan, consulte et télécharge le rapport |
| Administrateur *(à confirmer)* | Supervise le système, les scans et les journaux |
| Scanner de vulnérabilités | Composant technique qui analyse l'image (Clair, Semgrep ou autre, selon l'implémentation finale) ; branché derrière un port du module `scan` |
| Sources de connaissance externes | NVD, documentation CVE, avis de sécurité |
| Fournisseur de LLM | Service de génération de texte utilisé via Spring AI, branché derrière un port du module `analysis` |

## 4. Scénario d'utilisation principal

1. L'utilisateur accède à l'application DevGuard.
2. Il soumet une image Docker à analyser (REST, module `scan`).
3. Le module `scan` valide la soumission, crée la demande de scan (statut « en attente ») et publie un événement de demande de scan.
4. Une réponse immédiate (identifiant de scan, statut) est renvoyée à l'utilisateur.
5. Le module `scan` consomme l'événement, exécute le scanner dans un environnement isolé et identifie les vulnérabilités.
6. Les résultats sont normalisés dans le modèle commun du module `scan`, persistés, puis un événement « scan terminé » est publié.
7. Le module `analysis` consomme cet événement et récupère les findings **via la façade publiée du module `scan`**.
8. Les informations pertinentes sur chaque vulnérabilité sont récupérées (cache, puis NVD et documentation).
9. Spring AI, via une approche RAG, génère explications, impact et recommandations à partir des findings et du contexte récupéré.
10. Les analyses sont persistées, un événement « analyse terminée » est publié et le rapport est mis à disposition.
11. L'utilisateur consulte le rapport et peut le télécharger en PDF.

## 5. Exigences fonctionnelles

### 5.1 Scan d'images Docker

- **EF-1** Accepter la soumission d'une image Docker (nom, tag ou référence).
- **EF-2** Valider la soumission avant de créer le scan.
- **EF-3** Déclencher l'analyse de vulnérabilités.
- **EF-4** Identifier les vulnérabilités connues dans les composants et paquets de l'image.
- **EF-5** Collecter les identifiants CVE et les niveaux de sévérité lorsqu'ils sont disponibles.
- **EF-6** Normaliser la sortie du scanner dans un format commun *(réalisé dans l'adaptateur de scanner du module `scan`, voir 7.1)*.
- **EF-7** Associer chaque finding au scan correspondant.

### 5.2 Traitement en arrière-plan

- **EF-8** Exécuter les scans de façon asynchrone.
- **EF-9** Séparer la gestion des requêtes de l'exécution des scans.
- **EF-10** Gérer plusieurs scans simultanément.
- **EF-11** Communiquer entre composants de manière asynchrone.
- **EF-12** Gérer les échecs de traitement et les relances (retries).
- **EF-13** Exposer le statut d'un scan (en attente, en cours, terminé, échoué).

### 5.3 Analyse des vulnérabilités

- **EF-14** Traiter les findings bruts du scanner.
- **EF-15** Récupérer des informations complémentaires auprès de sources fiables.
- **EF-16** Fournir une explication contextuelle de chaque vulnérabilité et de son impact potentiel.
- **EF-17** Fournir des recommandations de remédiation fondées sur la documentation récupérée.
- **EF-18** Ne produire aucune affirmation de sécurité non étayée.

### 5.4 Rapports assistés par IA (RAG)

- **EF-19** Intégrer Spring AI.
- **EF-20** Récupérer la documentation de sécurité pertinente (RAG).
- **EF-21** Fournir au modèle les findings du scanner et le contexte récupéré.
- **EF-22** Générer explications, descriptions d'impact et recommandations.
- **EF-23** Rattacher l'analyse générée au rapport du scan correspondant.
- **EF-24** Distinguer visuellement les données du scanner et l'interprétation de l'IA.

### 5.5 Gestion des rapports

- **EF-25** Présenter un rapport structuré (détails des vulnérabilités, sévérités, explications IA).
- **EF-26** Permettre le téléchargement du rapport en PDF.
- **EF-27** Conserver les scans pour consultation ultérieure.

## 6. Architecture (Pyramid)

### 6.1 Règles Pyramid applicables au projet

Cette section résume les règles du livre blanc et du squelette qui s'imposent à DevGuard. Les implémentations exactes de NAF et de tout élément absent du squelette ne doivent pas être supposées.

- **Modules métier.** Le système est découpé en modules métier autonomes, chacun avec ses propres couches et **sa propre base de données** (aucun module ne lit la base d'un autre).
- **Couches par module.** DAL (accès aux données et à toute ressource externe), Service (logique métier et façade), WS (exposition : REST, gRPC, messagerie entrante).
- **Règle de convergence.** Une couche ne dépend que de l'**interface** de la couche immédiatement inférieure : pas de saut de couche, pas de dépendance entre pairs.
- **Communication entre modules.** Uniquement de façade à façade (`service-api`). Jamais vers le `service-impl`, un DAL ou la base d'un autre module.
- **Assemblage.** Les implémentations concrètes ne se rencontrent que dans l'artefact `app`, qui sélectionne les adaptateurs actifs.
- **Transactions.** Une transaction ne traverse jamais un module ; la cohérence entre modules passe par des événements et des appels de façade, sans transaction distribuée.
- **Déploiement.** Le même code peut tourner en un seul processus ou en plusieurs (modèle M/P) : c'est une décision d'assemblage, pas de code.

### 6.2 Modules métier **[Proposition]**

| Module | Responsabilité | Propriétaire |
| --- | --- | --- |
| `scan` | Soumission, validation, cycle de vie du scan, exécution du scanner, normalisation et persistance des findings, statut du scan | Cybersécurité (+ répartition à convenir pour la soumission/API) |
| `analysis` | Récupération du contexte (RAG), génération des explications, persistance des analyses, rapport structuré et PDF | Med Amine Sdiri |

Kafka, Caffeine, le fournisseur de LLM, NVD et le moteur PDF **ne sont pas des modules** : ce sont des capacités d'infrastructure, branchées comme **adaptateurs** derrière des ports de la couche DAL (section 6.4).

Un module `report` séparé (assemblage du rapport et PDF) reste possible si l'équipe le juge nécessaire ; il n'est pas retenu à ce stade pour limiter le nombre de frontières à maintenir.

### 6.3 Anatomie d'un module (squelette)

Chaque module est une copie du squelette, avec ses coordonnées Maven et ses packages renommés (par exemple `net.devguard.analysis.*`, **[Proposition]**).

| Sous-projet | Rôle | Dépend de | État dans le squelette |
| --- | --- | --- | --- |
| `infra` | Entités de domaine, valeurs, énumérations | rien | Implémenté (exemple) |
| `dal-api` | Contrats de persistance et de ressources externes (ports) | `infra` | Implémenté (exemple) |
| `dal-jpa` | Adaptateur JPA | `dal-api`, `infra` | Implémenté (H2 en dev, driver PostgreSQL présent) |
| `dal-mongodb` | Adaptateur MongoDB | `dal-api`, `infra` | Emplacement réservé |
| `dal-messaging` | Adaptateur de messagerie (publication) | `dal-api` | Emplacement réservé, vide |
| `service-api` | Façade publiée du module et DTO de service | `infra` | Implémenté (exemple) |
| `service-impl` | Logique métier, implémentation locale de la façade | `service-api`, `dal-api` | Implémenté (exemple) |
| `service-rest-cli` | Client REST distant implémentant la façade | `service-api` | Emplacement réservé |
| `service-grpc-cli` | Client gRPC distant implémentant la façade | `service-api` | Emplacement réservé, sans `.proto` |
| `ws-rest` | Contrôleurs REST (OpenAPI) | `service-api` | Implémenté (exemple) |
| `ws-grpc` | Serveur gRPC | `service-api` | Emplacement réservé, sans `.proto` |
| `app` | Assemblage, configuration, Resilience4j, Actuator, NAF (en bordure) | artefacts sélectionnés | Implémenté |

**Emplacements à créer pour DevGuard [Proposition]** (hors squelette) :

| Nouvel emplacement | Module | Rôle |
| --- | --- | --- |
| `dal-scanner` | `scan` | Adaptateur du scanner (Clair, éventuellement Semgrep) et normalisation |
| `dal-http` | `analysis` | Client NVD / sources de documentation |
| `dal-ai` | `analysis` | Spring AI : client LLM, embeddings, magasin vectoriel |
| `dal-cache` | `analysis` | Cache Caffeine implémentant le port de cache |
| `dal-pdf` | `analysis` | Moteur de génération PDF |
| `ws-messaging` | `scan`, `analysis` | Consommateurs d'événements Kafka (entrée), qui appellent la façade |

Le livre blanc place « publisher/consumer » dans `dal-messaging`, mais un consommateur déclenche le métier et doit donc appeler la façade, ce que la règle `dal-* → dal-api` interdit. D'où la proposition : **`dal-messaging` = publication, `ws-messaging` = consommation**. À valider avec l'encadrant.

### 6.4 Ports sortants et adaptateurs **[Proposition]**

| Port (`dal-api`) | Module | Adaptateur | Responsable |
| --- | --- | --- | --- |
| Repositories (scans, findings) | `scan` | `dal-jpa` | Cybersécurité |
| `ScanEngine` | `scan` | `dal-scanner` | Cybersécurité |
| `ScanEventPublisher` | `scan` | `dal-messaging` (Kafka) | Kafka |
| Repositories (analyses, rapports) | `analysis` | `dal-jpa` | Med Amine Sdiri |
| `CveContextSource` | `analysis` | `dal-http` (NVD) | Med Amine Sdiri |
| `CveMetadataCache` | `analysis` | `dal-cache` (Caffeine) | Caffeine |
| `LlmGateway`, `KnowledgeIndex` | `analysis` | `dal-ai` (Spring AI) | Med Amine Sdiri |
| `ReportRenderer` | `analysis` | `dal-pdf` | Med Amine Sdiri |
| `AnalysisEventPublisher` | `analysis` | `dal-messaging` (Kafka) | Kafka |

Les adaptateurs ne se connaissent pas entre eux : le cache-aside (cache, puis source, puis mise en cache) est orchestré par `service-impl` à travers deux ports.

### 6.5 Contrats entre modules **[Proposition]**

| Contrat | Producteur → consommateur | Mécanisme |
| --- | --- | --- |
| Façade `ScanFacade` (`service-api` de `scan`) : statut, résumé du scan, findings | `scan` → `analysis`, API | Appel de façade : local si co-déployés, **gRPC** via `service-grpc-cli` / `ws-grpc` si le module `scan` est un processus distinct |
| Événement « scan demandé » | `scan` → `scan` | Kafka (`dal-messaging` → `ws-messaging`) |
| Événement « scan terminé » (notification légère : `scanId`, statut, horodatage) | `scan` → `analysis` | Kafka |
| Événement « analyse terminée » (`scanId`, statut : terminée / partielle / échouée) | `analysis` → reste du système | Kafka |
| Façade `AnalysisFacade` (`service-api` de `analysis`) : statut, rapport, PDF | `analysis` → API / utilisateur | REST (`ws-rest`), gRPC éventuel |

L'événement « scan terminé » est une **notification** ; les findings sont lus via la façade du module `scan`. Ainsi le module `analysis` ne manipule jamais le format brut du scanner ni la base du module `scan`, et il conserve seulement des **références étendues** (instantané de `scanId`, image, version du scanner, date) dans ses propres entités.

### 6.6 Flux de données

1. Le client envoie une requête REST de soumission au module `scan` (`ws-rest` → façade).
2. La façade valide, enregistre le scan (statut « en attente ») et publie « scan demandé » via le port d'événements ; l'identifiant est renvoyé immédiatement.
3. Le consommateur du module `scan` (`ws-messaging`) appelle la façade, qui exécute le scanner via `ScanEngine`, normalise, persiste, puis publie « scan terminé ».
4. Le consommateur du module `analysis` reçoit l'événement et appelle `AnalysisFacade.requestAnalysis(scanId)` ; le traitement se poursuit en arrière-plan.
5. Le module `analysis` lit les findings via `ScanFacade`, récupère le contexte (cache, puis sources externes), génère l'analyse, la persiste et publie « analyse terminée ».
6. Le rapport et le PDF sont servis par `ws-rest` du module `analysis`.

Le statut global affiché à l'utilisateur (scan + analyse) peut être composé de deux façons, **à décider** : le module `scan` écoute « analyse terminée » pour passer le scan à l'état final, ou le client interroge les deux modules.

### 6.7 Déploiement **[Proposition]**

- Développement : les deux modules peuvent être co-déployés dans un seul processus (M/1) avec des façades locales.
- Démonstration et test de charge : un processus par module (M/P), reliés par Kafka et gRPC. Cela permet de démontrer les technologies imposées et de passer à l'échelle le module le plus sollicité.
- Un point d'entrée unique (passerelle) n'est pas un module métier ; son besoin est à décider.

### 6.8 Technologies imposées par l'encadrant

| Technologie / concept | Usage attendu dans DevGuard | Emplacement Pyramid |
| --- | --- | --- |
| Spring Framework / Spring Boot | Socle de tous les modules (Spring Boot 3.3.5, Java 17, Maven d'après le squelette) | `app` et adaptateurs |
| JPA | Persistance des scans, vulnérabilités, analyses, rapports | `dal-jpa` de chaque module |
| Servlets | Couche web sous-jacente des endpoints REST | `ws-rest` (Spring Web) |
| API REST | Soumission des scans, consultation des résultats | `ws-rest` |
| gRPC | Appels de façade entre modules séparés ; contrat `.proto` à définir | `ws-grpc` + `service-grpc-cli` |
| Communication asynchrone | Traitement des scans longs et événements (Kafka) | `dal-messaging` + `ws-messaging` |
| Logback | Journalisation structurée, corrélation par `scanId` (MDC) | `app` (configuration) |
| Tests unitaires | Logique métier, normalisation, services | Dans chaque sous-projet |
| Tests d'intégration | Chaînes REST, persistance, messagerie | `app` |
| Circuit breaking | Appels vers NVD, le LLM et la façade distante du module `scan` | Adaptateurs sortants (Resilience4j) |
| Retries | Relance des erreurs transitoires sur appels distants | Adaptateurs sortants ; la relance durable des messages relève de Kafka |
| Architecture Pyramid | Modules, couches, règle de convergence, assemblage | Structure Maven + tests ArchUnit |
| NAF | Présent à la bordure `app` dans le squelette (artefact `net.thevpc.nuts`, intégration Spring via le profil optionnel `-Pnaf-spring`) ; usage réel dans DevGuard à définir | `app` |

> Le squelette précise que les circuits breakers et retries courts protègent des **appels distants** à sémantique de relance sûre ; ils ne remplacent ni un workflow métier durable ni une file de messages.

### 6.9 Correspondance avec la v1.0

| v1.0 (service proposé) | v1.1 (Pyramid) |
| --- | --- |
| Service API / Gateway | `ws-rest` de chaque module ; passerelle éventuelle à décider |
| Service d'orchestration asynchrone (Kafka) | Adaptateurs `dal-messaging` (publication) et `ws-messaging` (consommation) |
| Service de scan / sécurité | Module `scan` (adaptateur `dal-scanner`) |
| Service d'analyse IA | Module `analysis` (adaptateur `dal-ai`) |
| Cache de métadonnées (module transverse) | Adaptateur `dal-cache` implémentant `CveMetadataCache` |

## 7. Spécification des composants clés

### 7.1 Scan de sécurité (module `scan`)

- **Scanner conteneur** (type Clair) : vulnérabilités connues dans les paquets système et dépendances supportées. Il est appelé via le port `ScanEngine`, implémenté par l'adaptateur `dal-scanner`.
- **Analyse statique** (type Semgrep) : motifs de code dangereux, si l'analyse de code source est incluse (second adaptateur du même port).
- Il ne faut pas supposer que Clair et Semgrep sont déployés ensemble : la configuration finale sera déterminée à l'implémentation.
- **Normalisation :** la conversion de la sortie du scanner vers le modèle du domaine est faite dans l'adaptateur, comme la conversion domaine ↔ JPA dans `dal-jpa`. Le reste du système ne voit jamais le format brut.
- **Entrée :** référence d'image Docker. **Sortie :** liste de findings normalisés (CVE, paquet, version, sévérité, correctif disponible si connu).

### 7.2 Pipeline RAG avec Spring AI (module `analysis`)

1. Recevoir la notification de fin de scan et lire les findings normalisés via `ScanFacade`.
2. Extraire les identifiants CVE et informations pertinentes.
3. Récupérer la documentation pertinente dans les sources de confiance (`CveContextSource`, après `CveMetadataCache`).
4. Préparer le contexte (findings + documents récupérés, via `KnowledgeIndex`).
5. Envoyer le tout au modèle de langage via `LlmGateway` (implémenté avec Spring AI dans `dal-ai`).
6. Générer explications, impact potentiel et recommandations.
7. Associer l'analyse au rapport du scan.

**Sources de connaissance envisagées :** National Vulnerability Database (NVD), documentation CVE, avis de sécurité de confiance, documentation des paquets et composants affectés.

**Exigences qualité :** exactitude factuelle, traçabilité, ancrage dans les sources. Les sources utilisées doivent pouvoir être citées dans le rapport. Les bibliothèques Spring AI ne sont utilisées que dans `dal-ai`.

### 7.3 Cache Caffeine

- Adaptateur `dal-cache` implémentant le port `CveMetadataCache` défini dans le `dal-api` du module `analysis`.
- Cache local en mémoire des métadonnées de vulnérabilités (description CVE, informations associées).
- Clé de cache : identifiant CVE + source/version.
- Cache hit : réutilisation ; cache miss : récupération à la source puis mise en cache (orchestré par `service-impl`).
- Politique d'expiration et de rafraîchissement pour éviter de servir des données périmées.
- La base de données reste la source de vérité durable ; Caffeine est un stockage temporaire.
- Caffeine n'est pas une base vectorielle et ne fait pas de recherche sémantique.

### 7.4 Messagerie asynchrone (Kafka)

- Publication : adaptateur `dal-messaging` implémentant les ports d'événements des modules. Consommation : `ws-messaging`, qui appelle la façade du module.
- Transport des demandes de scan et des événements de traitement entre composants.
- Conception précise des topics et des événements à définir (non figée à ce stade).
- Gestion des échecs : relances, gestion des messages en erreur (file de messages en erreur), responsabilité du membre Kafka. Les consommateurs doivent être idempotents.

### 7.5 Génération du rapport PDF (module `analysis`)

- Contenu : informations du scan, liste des vulnérabilités, sévérités, explications et recommandations IA, sources.
- Séparation visible entre données du scanner et interprétation de l'IA.
- Technique de génération à déterminer, derrière le port `ReportRenderer` (adaptateur `dal-pdf`).

## 8. Exigences non fonctionnelles

### 8.1 Scalabilité et performance

- Traitement asynchrone des scans longs.
- Aucun scan ni génération IA coûteuse dans le traitement d'une requête HTTP ordinaire.
- Accès base de données efficace, mise en cache des informations fréquentes, appels externes contrôlés.
- **Test de charge :** Apache JMeter, cible d'environ 1000 utilisateurs concurrents. Il s'agit d'un objectif de test, non d'un résultat déjà atteint. Le LLM sera simulé par un adaptateur de test (le port `LlmGateway` le permet).
- Mesures attendues : temps de réponse, débit, taux d'erreurs, comportement sous charge.

### 8.2 Résilience

- Circuit breakers et retries (Resilience4j, politiques nommées dans `application.properties`) sur les appels vers NVD, le LLM et la façade distante du module `scan`.
- Comportement dégradé défini en cas d'indisponibilité d'une source externe (par exemple, rapport avec données scanner seules si l'IA est indisponible).

### 8.3 Sécurité

- Ne jamais faire confiance aveuglément aux images Docker ni aux contenus soumis par l'utilisateur.
- Exécuter le scan dans un environnement isolé et avec des ressources limitées.
- Valider strictement les entrées.
- Authentification et autorisation : à définir selon l'implémentation.

### 8.4 Observabilité

- Journalisation avec Logback (niveaux, corrélation par identifiant de scan via MDC ; le motif de log du squelette devra être adapté pour afficher le `scanId`).
- Suivi des erreurs et des traitements en arrière-plan (Actuator et métriques Prometheus fournis par le squelette).

### 8.5 Maintenabilité et testabilité

- Modules aux responsabilités claires et frontières imposées par le build.
- Couverture par des tests unitaires et d'intégration ; ports injectables pour simuler LLM, NVD, scanner et messagerie.
- Privilégier des solutions pratiques et maintenables, sans technologie superflue.

### 8.6 Conformité à l'architecture Pyramid

- Les tests d'architecture du squelette (`PyramidBoundaryTest`) sont conservés et **étendus** aux nouveaux packages (`dal.http`, `dal.ai`, `dal.cache`, `dal.pdf`, `ws.messaging`, etc.) : leurs règles actuelles ne couvrent que `dal.jpa`, `service.impl`, `ws.rest`, `infra`, `service.api` et `dal.api`.
- Un module ne dépend d'un autre module que par son `service-api`.
- Aucune bibliothèque d'infrastructure (Spring AI, Kafka, Caffeine, client HTTP, moteur PDF) en dehors de son sous-projet d'adaptateur.

## 9. Organisation de l'équipe

| Domaine | Responsable | Sous-projets concernés |
| --- | --- | --- |
| Spring AI et analyse de vulnérabilités assistée par IA | Med Amine Sdiri | Module `analysis` : `infra`, `dal-api`, `dal-jpa`, `dal-http`, `dal-ai`, `dal-pdf`, `service-api`, `service-impl`, `ws-rest` |
| Kafka et communication asynchrone | À compléter | `dal-messaging` et `ws-messaging` des deux modules, configuration du broker, messages en erreur |
| Caffeine et mise en cache | À compléter | `dal-cache` du module `analysis` |
| Cybersécurité et intégration du scan | À compléter | Module `scan` : `dal-scanner` (Clair), isolation, normalisation, persistance |
| gRPC (contrat `.proto`, `ws-grpc`, `service-grpc-cli`) | À répartir | Façade `ScanFacade` ; proposition : serveur côté `scan`, client utilisé par `analysis` |
| Soumission et API du module `scan` | À répartir | `service-*` et `ws-rest` du module `scan` |

Cette répartition reflète les responsabilités initiales et sera mise à jour selon le travail réellement effectué.

## 10. Livrables

- Code source des modules (dépôt Git), chacun conforme à l'anatomie du squelette.
- Application fonctionnelle couvrant le scénario principal.
- Tests unitaires et d'intégration, et tests d'architecture étendus.
- Plan et résultats du test de charge JMeter.
- Documentation d'architecture : modules, ports et adaptateurs, contrats inter-modules, déploiement, Pyramid et NAF.
- Rapport de projet et présentation.

## 11. Éléments à vérifier ou à décider

Les points suivants ne sont pas établis et ne doivent pas être présentés comme réalisés avant vérification.

**Fixé par le squelette de l'encadrant :** Java 17, Spring Boot 3.3.5, Maven ; modules et règles de dépendance listés en 6.3 ; JPA avec H2 en développement ; Resilience4j et Actuator dans `app` ; tests d'architecture ArchUnit.

**Propositions de cette version, à valider avec l'équipe et l'encadrant :**

- Décomposition en deux modules `scan` et `analysis` (et non en quatre services).
- Normalisation du résultat du scanner dans le module `scan` ; le module `analysis` ne reçoit jamais le format brut.
- Notification légère « scan terminé » plus lecture des findings par la façade, plutôt qu'un message contenant tout le résultat.
- Rôle de gRPC : appels de façade entre modules séparés.
- Nouveaux emplacements (`dal-scanner`, `dal-http`, `dal-ai`, `dal-cache`, `dal-pdf`, `ws-messaging`) et séparation publication/consommation des événements.
- Co-déploiement en développement et déploiement M/P pour la démonstration.
- Composition du statut global scan + analyse.
- Besoin d'une passerelle d'entrée.

**Toujours ouverts :**

- Scanner ou combinaison de scanners finalement retenus et format réel de leur sortie.
- Conception précise des topics et événements Kafka.
- Technologie et schéma de base de données de chaque module (PostgreSQL à confirmer ; H2 en développement seulement).
- Base vectorielle ou magasin d'embeddings utilisé pour le RAG.
- Fournisseur du modèle de langage.
- Mécanisme d'authentification et d'autorisation.
- Implémentation de la génération PDF.
- Rôle réel de NAF dans DevGuard (le squelette le place à la bordure `app` ; le document `NAF_INTEGRATION.md` cité par le README n'est pas dans le dépôt).
- Statut réel du test des 1000 utilisateurs concurrents.
- Composants effectivement implémentés et testés.

## 12. Critères d'acceptation

1. Un utilisateur peut soumettre une image et recevoir immédiatement un identifiant de scan.
2. Le scan s'exécute en arrière-plan et son statut est consultable.
3. Le rapport contient les vulnérabilités détectées par le scanner, clairement séparées de l'analyse IA.
4. Chaque explication IA s'appuie sur des findings réels et un contexte récupéré.
5. Le rapport est téléchargeable en PDF.
6. Toutes les technologies imposées sont démontrées et documentées.
7. Une défaillance d'un service externe ne provoque pas l'arrêt global (retries, circuit breaker).
8. Le test JMeter est exécuté et ses résultats sont documentés honnêtement.
9. Le build échoue si une règle de dépendance Pyramid est violée (tests d'architecture étendus à tous les sous-projets).
10. Aucun module n'accède à la base de données, au DAL ou à l'implémentation d'un autre module ; les échanges passent par les façades et les événements.
