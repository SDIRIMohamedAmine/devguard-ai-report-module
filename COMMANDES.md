# DevGuard — Commandes de lancement

Prototype : backend **Pyramid/Spring Boot** + frontend **React/Vite**.
LLM : **Groq Cloud** (clé dans `analysis/.env`).

---

## Prérequis

| Outil | Vérification |
|---|---|
| Java 17 | `java -version` |
| Maven 3.9 | `mvn -version` (sinon : `C:\apache-maven-3.9.6\bin`) |
| Node.js 18+ | `node -v` |

**Clé API Groq** : crée-la sur https://console.groq.com/keys puis colle-la dans :

```
analysis\.env          →  GROQ_API_KEY=gsk_...
analysis\app\.env      →  GROQ_API_KEY=gsk_...   (même clé)
```

---

## Backend (port 8080)

Depuis la racine du projet (`D:\Projects\projet semestriel TBS`) :

```powershell
# 1. Dépendances dans le repo local (une fois, ou après changement de pom)
cd analysis
mvn install -DskipTests

# 2. Lancer le backend (profil mock par défaut)
mvn -pl app spring-boot:run
```

Ou depuis IntelliJ : ouvrir le dossier `analysis/`, lancer la classe
`net.devguard.analysis.app.AnalysisApplication`.

**Vérification :**

```powershell
curl http://localhost:8080/actuator/health
```

---

## Frontend (port 5173)

Nouveau terminal, depuis la racine :

```powershell
cd frontend
npm install          # une fois
npm run dev          # serveur de dev avec proxy /api → :8080
```

Puis ouvre **http://localhost:5173** dans le navigateur.

**Build de production (optionnel) :**

```powershell
cd frontend
npm run build        # sort dans frontend/dist/
```

---

## Tests

```powershell
cd analysis
mvn test             # 9 tests (contexte Spring + règles ArchUnit)
```

---

## Chaîne de démo (1 terminal backend + 1 terminal frontend)

```powershell
# Terminal 1 — backend
cd analysis
mvn -pl app spring-boot:run

# Terminal 2 — frontend
cd frontend
npm run dev
```

1. Ouvre http://localhost:5173
2. Laisse le scan ID `scan-001` (ou tape un ID libre)
3. Clique **« Lancer l'analyse »**
4. Attends le statut `COMPLETED` / `PARTIAL`
5. Les sections **[IA]** s'affichent (analyse Groq), le PDF se génère

---

## Endpoints REST utiles

| Méthode | URL | Rôle |
|---|---|---|
| POST | `/api/analyses/{scanId}` | Lancé l'analyse (202) |
| GET | `/api/analyses/{scanId}` | Statut |
| GET | `/api/reports/{scanId}` | Rapport JSON |
| POST | `/api/reports/{scanId}/pdf` | Générer le PDF |
| GET | `/api/reports/{scanId}/pdf` | Télécharger le PDF |

---

## Configuration LLM (Groq)

Fichier : `analysis/app/src/main/resources/application.properties`

```properties
devguard.llm.base-url=https://api.groq.com/openai
devguard.llm.api-key=${GROQ_API_KEY:placeholder-missing-key}
devguard.llm.models=openai/gpt-oss-120b,openai/gpt-oss-20b,qwen/qwen3.8-27b
devguard.llm.quota-cooldown-minutes=15
```

- **Bascule auto** : si un modèle renvoie 429 (quota), passage au suivant,
  modèle en cooldown 15 min.
- **Circuit breaker** : si tous les modèles échouent, pause 60 s puis nouvelle
  tentative.

---

## RAG — dataset CVE + magasin vectoriel (nouveau)

Le pipeline RAG interroge désormais un **index vectoriel Lucene** construit à partir du
dataset [CVE & CWE (1999–2025)](https://www.kaggle.com/datasets/stanislavvinokur/cve-and-cwe-dataset-1999-2025)
(280 694 lignes). Les embeddings utilisent un endpoint **compatible OpenAI** — distinct du chat Groq,
qui n'expose pas de `/embeddings`.

### 1. Télécharger le dataset (une fois)

Le CSV est identique sur HuggingFace (pas de clé Kaggle requise) :

```powershell
New-Item -ItemType Directory -Force dataset | Out-Null
Invoke-WebRequest -Uri "https://huggingface.co/datasets/stasvinokur/cve-and-cwe-dataset-1999-2025/resolve/main/CVE_CWE_2025.csv" -OutFile "dataset\CVE_CWE_2025.csv"
```

### 2. Clé d'embedding (une fois)

Créez une clé gratuite sur l'un des fournisseurs compatibles OpenAI puis, dans
`analysis\.env` (et/ou `analysis\app\.env`) :

```
RAG_EMBED_API_KEY=sk-...
```

| Fournisseur | `devguard.rag.embed.base-url` | `devguard.rag.embed.model` |
|---|---|---|
| Jina AI (**défaut**, clé `jina_…`) | `https://api.jina.ai` | `jina-embeddings-v3` |
| Mistral | `https://api.mistral.ai` | `mistral-embed` |
| OpenAI | `https://api.openai.com` | `text-embedding-3-small` |

> ⚠️ **HuggingFace ne fonctionne plus** : son endpoint compatible OpenAI est limité au
> chat, et ses modèles d'embeddings exigent des crédits payants depuis 2025/26.
> Clé Jina gratuite (10M tokens, sans carte) : jina.ai → API Dashboard.

Réglages dans `analysis/app/src/main/resources/application.properties` (bloc `--- RAG ---`).

### 3. Ingestion (chunking + embeddings + index) — une fois

```powershell
cd analysis
# essai rapide sans appel API (chunking seul) :
mvn -pl app spring-boot:run "-Dspring-boot.run.arguments=--rag.ingest=true --rag.ingest.dry-run=true --rag.ingest.limit=1000"

# ingestion réelle (limit=0 → les 280k lignes ; ~30-60 min selon le fournisseur) :
mvn -pl app spring-boot:run "-Dspring-boot.run.arguments=--rag.ingest=true --rag.ingest.limit=5000"
```

L'index est écrit dans `vectorstore/` (Lucene HNSW). L'application s'arrête toute seule
à la fin. **Redémarrez-la ensuite** pour charger le magasin.

Options : `--rag.ingest.limit=N` (0 = tout), `--rag.ingest.dry-run=true` (sans API),
`--devguard.rag.ingest.csv=<chemin>` (CSV hors `dataset/`),
`--devguard.rag.ingest.sleep-ms=500` (throttle si rate-limit).

### 4. Utilisation

Aucun changement : `mvn -pl app spring-boot:run` puis le frontend. Chaque finding est
cherché dans l'index (CVE exacte + k-NN sémantique), les top passages alimentent le prompt
et reviennent en citations **« Corpus CVE (RAG) »** dans le rapport.

Sans clé d'embedding ou sans ingestion, l'application reste fonctionnelle : repli sur
l'index mémoire lexical d'origine (comportement avant la feature).

---


## Dépannage

| Symptôme | Cause / fix |
|---|---|
| `placeholder-missing-key` dans les logs | Clé absente de `analysis/.env` et `analysis/app/.env` |
| `401 Invalid credential` | Clé Groq invalide ou expirée — régénère sur console.groq.com/keys |
| `429 ... rate limit` | Limite gratuite atteinte — les modèles basculent automatiquement ; réessaie plus tard |
| Port 8080 déjà occupé | `Get-NetTCPConnection -LocalPort 8080` puis tue le PID |
| Frontend ne rejoint pas le backend | Vérifie que le backend tourne (health OK) et relance `npm run dev` |
| `mvn` introuvable | `$env:Path = "C:\apache-maven-3.9.6\bin;$env:Path"` |
| `Magasin vectoriel absent` au démarrage | Lancez l'ingestion : `--rag.ingest=true` (voir section RAG) |
| `Embedding impossible — vérifiez devguard.rag.embed.api-key` | `RAG_EMBED_API_KEY` absent de `.env`, ou fournisseur/base-url incorrect |
| Rapport sans sections « Corpus CVE (RAG) » | Repli lexical actif : index non ingéré ou API d'embedding injoignable (voir logs) |








Backend (1er terminal — IntelliJ ou cmd)
cd D:\Projects\projet semestriel TBS\analysis
mvn -pl app spring-boot:run
Ou IntelliJ : classe net.devguard.analysis.app.AnalysisApplication → Run  
Vérif : http://localhost:8080/actuator/health → "status":"UP"
Frontend (2e terminal)
cd D:\Projects\projet semestriel TBS\frontend
npm run dev
Vérif : http://localhost:5173 s'ouvre
Puis dans le navigateur
1. Ouvre http://localhost:5173
2. Laisse scan-001 (ou tape un ID)
3. Clique Lancer l'analyse
4. Attends COMPLETED → sections IA + PDF