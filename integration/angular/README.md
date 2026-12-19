# Intégration de la page IA (module B) dans le shell Angular (module A)

**Livraison : bundle hébergé, chargé à l'exécution.** Vous ne copiez aucun fichier
de build — seulement `ai-page.d.ts` pour la résolution des types TypeScript.

> **Version courante : `v1.1.0`.** `v1.0.0` reste en ligne, figée et
> inchangée ; elle ne contient ni `authRequired` ni `autoLoad`.

---

## 1. URLs hébergées et versionnées

Servies par notre backend Spring Boot (aucun CDN, aucun proxy de votre côté) :

| Rôle | URL |
| --- | --- |
| Bundle **UMD** (`<script>`) | `http://100.103.179.38:8080/ai-page/v1.1.0/ai-page.umd.js` |
| Bundle **ESM** (`import()`) | `http://100.103.179.38:8080/ai-page/v1.1.0/ai-page.js` |
| **Styles** | `http://100.103.179.38:8080/ai-page/v1.1.0/ai-page.css` |

- La version est celle de `package.json` du module B. `npm run ship:lib`
  reconstruit le bundle et le republie sous `/ai-page/v<v>/` : les versions
  précédentes **restent en ligne et intactes**, le cache se casse sur l'URL.
- **`v1.0.0` est figée.** Toute évolution cassante ira dans `v2.0.0`, après
  vous l'avoir annoncée.
- Le bundle **embarque React** : aucune dépendance npm à ajouter chez vous.
- Types TypeScript : copiez `integration/angular/ai-page.d.ts` à côté de vos
  sources (seul fichier à copier) et importez depuis l'URL ESM.

---

## 2. API de montage (exacte)

```ts
interface AiPageHandle {
  /** Ré-applique les props (navigation `:runId`, jeton rafraîchi). */
  update(props: AiAdvisorPageProps): void
  /** Détruit la page — à appeler dans `ngOnDestroy`. */
  unmount(): void
}

function mountAiPage(container: HTMLElement, props?: AiAdvisorPageProps): AiPageHandle
```

**Mode UMD (le plus simple) :**

```html
<link rel="stylesheet" href="http://100.103.179.38:8080/ai-page/v1.1.0/ai-page.css" />

<div id="ai-host" style="height: 100%"></div>

<script src="http://100.103.179.38:8080/ai-page/v1.1.0/ai-page.umd.js"></script>
<script>
  const handle = DevGuardAiPage.mountAiPage(document.getElementById('ai-host'), {
    runId: '12',
    apiBase: 'http://100.103.179.38:8080',
    authToken: monJwt,          // jeton brut, SANS préfixe « Bearer »
    embedded: true,
    autoLoad: true,             // charge le rapport sans clic
  })
  // handle.unmount()  → dans ngOnDestroy
</script>
```

**Mode ESM :**

```ts
import { mountAiPage, AI_PAGE_EVENTS } from 'http://100.103.179.38:8080/ai-page/v1.1.0/ai-page.js'
```

`window.DevGuardAiPage` expose aussi `mountAiPage` et `AI_PAGE_EVENTS`.

> **Mode recommandé avec le chargement à l'exécution :** vous chargez le UMD et
> appelez `DevGuardAiPage.mountAiPage(...)` vous-même (§2) — aucun composant à
> importer, l'initialisation du bundle fait foi.
>
> **Wrapper Angular optionnel** : `integration/angular/ai-page.component.ts`
> (lecture du `:runId` via `ActivatedRoute`, `ngOnDestroy` → `unmount()`,
> `ngOnChanges` → `update()`). Il expose :
>
> - `@Input()` `runId`, `apiBase`, `authToken`, `autoLoad`
> - `@Output()` `openScan`, `reportReady`, `backToProjects`, `authRequired`
>
> et délègue au bundle hébergé : aucun build de notre part côté vous.
> Copiez `integration/angular/ai-page.d.ts` à côté de lui pour les types.

---

## 3. Types d'entrées (`AiAdvisorPageProps`)

| Prop | Type | Rôle |
| --- | --- | --- |
| `runId` | `string \| undefined` | Analyse à expliquer. Identique au paramètre de route `:runId`. |
| `apiBase` | `string \| undefined` | **Racine de notre API** — nous ajoutons `/api/…`. Requis depuis une autre origine : `http://100.103.179.38:8080`. Vide = appels relatifs. |
| `authToken` | `string \| undefined` | JWT **brut** (sans `Bearer`) transmis en `Authorization: Bearer …`. |
| `embedded` | `boolean \| undefined` | `true` dans le shell : désactive notre hauteur 100vh. |
| `autoLoad` | `boolean \| undefined` | **`true` pour le flux « Explain with AI »** : le rapport se charge tout seul. Défaut `false`. |
| `onOpenScan` | `(runId: string) => void` | Voir le résultat brut. |
| `onReportReady` | `(runId: string) => void` | Rapport disponible. |
| `onBackToProjects` | `() => void` | Retour à la liste des projets. |
| `onUnauthorized` | `() => void` | **401** : rafraîchir le jeton puis `update({ authToken })`. |

> Aucun `projectId`, `imageId`, `severity` ni `locale` n'est attendu : tout se
> résout côté serveur à partir de `runId`. La page est en français aujourd'hui.

---

## 4. Événements DOM (chargement à l'exécution)

Les événements sont des `CustomEvent` avec **`bubbles: true`** et
**`composed: true`** : écoutez sur le conteneur **ou** sur `document`.

| Événement | `event.detail` | Déclencheur |
| --- | --- | --- |
| `reportReady` | `{ runId: string }` | Rapport chargé (analyse terminée). |
| `openScan` | `{ runId: string }` | Clic sur « Voir le résultat brut ». |
| `backToProjects` | `{}` | Clic sur « Retour aux projets » (état vide). |
| `authRequired` | `{}` | **Une requête a répondu 401.** |

```ts
host.addEventListener('reportReady', (e) => rafraichirBadge((e as CustomEvent).detail.runId))
host.addEventListener('openScan',    (e) => ouvrirResultatBrut((e as CustomEvent).detail.runId))
host.addEventListener('backToProjects', () => router.navigate(['/projects']))
host.addEventListener('authRequired', () => rafraichirJetonPuisUpdate())
```

> ⚠️ **Un seul canal à la fois.** L'événement DOM est **toujours** émis ; le
> callback `props` n'est appelé que **si vous le passez**. Gardez vos callbacks
> sans écouter les événements, **ou** retirez les callbacks et écoutez les
> événements — faire les deux vous notifie deux fois.

Les noms sont exportés : `AI_PAGE_EVENTS`
= `['openScan','reportReady','backToProjects','authRequired']`.

### 4.1 Exploitation d'un 401

1. la page affiche *« Authentification requise : la session n'est pas
   reconnue »* — jamais un `HTTP 401` brut ;
2. `authRequired` part (et `onUnauthorized` si vous le passez) ;
3. vous rafraîchissez le jeton et appelez `handle.update({ authToken })` ;
4. **l'analyse reprend d'elle-même** — aucun recliquement, aucun remontage.

`update()` remplace bien le jeton des appels suivants (vérifié : monté avec
`TOKEN-A`, `update({ authToken: 'TOKEN-B' })`, appel suivant porteur de
`Bearer TOKEN-B`).

---

## 5. Que vaut `runId` ?

`runId` **est** notre `scanId` : même valeur, 1:1, lue dans le segment de
chemin de nos endpoints (`/api/analyses/{scanId}`). Le paramètre de votre route
`:runId` se transmet tel quel.

C'est aussi **l'id que produit Module D** (champ `scanId` du message
`scan-completed`, segment de `GET /api/contract/scans/{id}`). Si votre
`/scans/:runId` utilise un autre identifiant, donnez-nous la règle de
correspondance — nous n'avons pas aujourd'hui d'endpoint de résolution.

---

## 6. Côté API (module B)

| Méthode | Endpoint |
| --- | --- |
| `POST` | `/api/analyses/{scanId}` — lancer |
| `GET` | `/api/analyses/{scanId}` — statut |
| `GET` | `/api/reports/{scanId}` — rapport + explications IA |
| `POST` | `/api/reports/{scanId}/pdf` — générer le PDF |
| `GET` | `/api/reports/{scanId}/pdf` — télécharger le PDF |
| `POST` | `/api/analyses/{scanId}/chat` — **SSE, réponse en streaming** |

### 6.1 CORS

Votre origine `http://100.68.120.63:4200` est déjà dans la liste blanche, sur
`/api/**` **et** sur `/ai-page/**` :

```properties
devguard.cors.allowed-origins=http://localhost:5173,http://127.0.0.1:5173,http://100.68.120.63:4200
```

En-têtes autorisés : `*` → `Authorization` et `Content-Type` couverts.
`CorsFilter` tourne à `HIGHEST_PRECEDENCE` (avant l'auth) : le préflight
`OPTIONS` n'a jamais besoin de token, et une `401` reçoit quand même les
en-têtes CORS. **Envoyez-nous votre origine de production**, nous l'ajoutons.

### 6.2 Authentification (JWT)

```properties
# mode retenu pour l'intégration : RS256 contre votre JWKS
devguard.security.jwks-url=${DEVGUARD_JWKS_URL:}
# ex. DEVGUARD_JWKS_URL=http://100.79.192.55:8080/api/.well-known/jwks.json

# mode historique HS256 (tests internes)
devguard.security.shared-secret=${DEVGUARD_API_SECRET:}
```

| Point | Comportement |
| --- | --- |
| En-tête | `Authorization: Bearer <token>` uniquement — **nous ajoutons le préfixe**, envoyez le jeton brut. |
| Signature | `SHA256withRSA` sur la clé `kid` du JWKS (cache 5 min, rechargement sur `kid` inconnu = rotation). |
| `exp` / `nbf` | Contrôlés : jeton périmé ou pas encore valable → `401`. |
| `iss` / `aud` | **Jamais exigés**, jamais lus. |
| Identifiant utilisateur | Claim **`sub`**, exposé aux contrôleurs sous `devguard.userId`. |
| Sans jeton | `401` **avant** tout contrôleur — `null` n'est jamais traité comme « anonyme accepté ». |

Les deux propriétés vides = API ouverte (notre dev, tests, CI). Dites-nous
quand activer le JWKS : une variable d'environnement suffit.

### 6.3 HTTPS

Nous ne terminons pas de TLS aujourd'hui (HTTP simple sur `8080`). Dès que
votre shell passera en `https://`, le navigateur bloquera nos scripts, feuilles
et `fetch` en *mixed content*. Deux solutions — à choisir :

1. **vous mettez un reverse proxy devant nous** (TLS terminé chez vous) et vous
   nous donnez l'origine HTTPS pour `apiBase` et les trois URLs d'assets ;
2. **nous activons TLS** (`server.ssl.*` dans Spring Boot) — il nous faut un
   certificat, ou un auto-signé pour le LAN.

Nous confirmons avec vous **avant** votre bascule.

---

## 7. Documents à joindre

| Document | Contenu |
| --- | --- |
| `ANALYSIS_CONTRACT.md` | Contrat REST complet de notre module (endpoints, codes, payloads, SSE). |
| `KAFKA_CONTRACT.md` | `scan-completed` en entrée, `analysis-completed` en sortie. |
| `CLAIR_CONTRACT.md` | Ce que nous lisons chez le module D (scan). |
| `AI_MODULE_REPLY.md` | Réponses détaillées à vos dix questions (version anglaise). |
| `integration/angular/README.md` | Ce document. |

---

## 8. angular.json — charger la feuille de styles

```json
"styles": [
  "src/styles.css",
  "http://100.103.179.38:8080/ai-page/v1.1.0/ai-page.css"
]
```

> ⚠️ Ne mettez **pas** cette feuille dans `styleUrls` du wrapper.
> Angular réécrit alors chaque sélecteur avec l'attribut `_ngcontent`, que les
> noeuds créés par React ne portent pas : **tous nos styles seraient ignorés**.
> Chargée globalement, la feuille reste sûre car 100 % des règles sont préfixées
> par `.dg-ai-page`, et les `@keyframes` portent tous le préfixe `dg-`.

## 9. Routes

```ts
const routes: Routes = [
  { path: 'ai', component: AiAdvisorPageComponent },
  { path: 'ai/:runId', component: AiAdvisorPageComponent },
];
```

Aucune route enfante, aucun `**`, aucune URL absolue, aucun `window.location`
de notre côté : rapport et chat s'affichent ensemble dans la zone principale.
