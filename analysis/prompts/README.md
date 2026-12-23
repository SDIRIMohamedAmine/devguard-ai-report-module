# Prompts de DevGuard

Dossier lue à chaque appel par l'adaptateur `FilePromptSource` (`dal-ai`).
**Modifier un fichier ici suffit : aucune recompilation, aucun redémarrage**
— le fichier est relu à l'appel suivant si sa date de modification a changé.

## Fichiers

| Fichier | Utilisé par | Rôle |
| --- | --- | --- |
| `analysis-system.txt` | pipeline RAG | consignes d'analyse + format JSON attendu |
| `analysis-user.txt` | pipeline RAG | structure du prompt envoyé pour chaque CVE |
| `chat-system.txt` | assistant de chat | persona + règles + contexte du rapport |
| `chat-user.txt` | assistant de chat | structure historique / passages / question |

## Jetons

Les jetons `{{nom}}` sont remplacés à l'exécution. Un jeton inconnu reste tel
quel et apparaît dans les logs (`WARN`) — c'est le signe d'une coquille.

| Gabarit | Jetons |
| --- | --- |
| `analysis-user` | `{{finding}}`, `{{context}}`, `{{passages}}` |
| `chat-system` | `{{reportContext}}` |
| `chat-user` | `{{history}}`, `{{passages}}`, `{{scanId}}`, `{{question}}` |
| `analysis-system` | *(aucun)* |

Le contenu des jetons est produit par le code (`RagOrchestrator`,
`ChatOrchestrator`) : ce sont les données, pas les consignes. On ne peut
éditer ici que la **forme** du prompt et les **règles**.

## Ordre de résolution

1. ce dossier (`devguard.prompts.dir`, par défaut `../prompts` relatif au
   répertoire de lancement) ;
2. à défaut, la valeur intégrée du module
   (`service-impl/src/main/resources/prompts/`).

Les deux jeux sont identiques au départ. **En cas de divergence, ce dossier
gagne.** Supprimer un fichier d'ici fait revenir la valeur intégrée.

Le dossier de résolution est configurable :

```properties
# application.properties
devguard.prompts.dir=../prompts
```

```bash
# ou par variable d'environnement
DEVGUARD_PROMPTS_DIR=/chemin/absolu/vers/prompts
```

Au démarrage, la ligne `[prompts] dossier externe … (actif|absent, valeurs
intégrées utilisees)` indique quel dossier a été retenu.
