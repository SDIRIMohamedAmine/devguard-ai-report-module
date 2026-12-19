# Handoff → Membre Caffeine / mise en cache

**À :** responsable de la ligne §9 « Caffeine et mise en cache »
**De :** Med Amine Sdiri — Module B (`analysis` : IA + rapport)
**Date :** 2 décembre 2026 — **non bloquant**

---

## Ce que j'ai déjà (ta ligne du §9 est déjà couverte)

Je t'écris parce que la ligne « Caffeine et mise en cache » est marquée
*« à compléter »* alors que l'implémentation existe et est testée. À toi de
dire si tu la reprends, si tu la valides, ou si tu construis par-dessus.

| Élément | Où |
|---|---|
| Adaptateur cache (Caffeine, cache-aside) | `analysis/dal-cache/.../CaffeineCveMetadataAdapter.java` |
| Test unitaire (expiration + éviction) | `analysis/dal-cache/src/test/.../CaffeineCveMetadataAdapterTest.java` |
| Port (interface) que l'adaptateur implémente | `analysis/dal-api/.../CveMetadataCache.java` |
| Orchestration cache-aside (cache → miss → NVD → put) | `analysis/service-impl/.../RagOrchestrator.java` |

5 tests verts, sans Spring ni réseau.

**Configuration actuelle** (`analysis/app/src/main/resources/application.properties`) :

```properties
devguard.cache.cve.expire-minutes=60
devguard.cache.cve.max-size=10000
```

**Règles respectées** : Caffeine n'existe que dans `dal-cache` (règle
ArchUnit, le build échoue sinon) ; le cache n'est **jamais** la source de
vérité — c'est la base de données.

---

## Ce que je te demande

### 1. Dis-moi si tu reprends la ligne

Soit je te la cède, soit tu la valides telle quelle, soit tu l'étend. Dans les
trois cas, dis-le moi pour que je mette à jour le §9 (il est marqué
*« à compléter »* alors que c'est fait).

### 2. Si tu veux aller plus loin — dis-moi ce que tu choisis

Le cache est aujourd'hui **en mémoire, donc par instance** : deux instances de
`analysis` n'ont pas le même cache, et un redémarrage le vide. C'est
volontaire pour le prototype.

- Tu veux un magasin partagé (Redis ?) → c'est un nouvel adaptateur derrière
  le **même port** `CveMetadataCache`, donc je ne touche à `service-impl`.
- Tu veux changer TTL / taille → ce sont deux propriétés, je change les
  valeurs, pas de rebuild.
- Tu veux ajouter l'invalidation par CVE → dis-moi le scénario.

### 3. Si tu préfères ne rien faire

Aucune action requise de ton côté. Je mets simplement le §9 à jour.

---

## Pour creuser de ton côté

```powershell
cd analysis
mvn -pl dal-cache -am test
```

Et pour voir le cache travailler en conditions réelles, lance le backend et
deux fois de suite la même analyse : le second appel est servi depuis le cache
(les appels NVD sont journalisés en `DEBUG`).

---

## Références

- `PROJECT_GUIDE.md` §4.6 — pourquoi `dal-cache` est un module à part
- `PROJECT_GUIDE.md` §4.2 — `CveMetadataCache`, le port que tu implémentes
- `DevGuard___Cahier_des_charges.md` §9 — ta ligne
