# ADR 0001 : un backend Node (Fastify) et une base PostgreSQL (CloudNativePG)

- **Statut** : acceptée
- **Date** : 22 novembre 2026
- **Briques** : `donnees`, `api`, `deploiement`

## Contexte

Les foyers partagent leurs données entre appareils et entre personnes : le `localStorage` ne suffit plus, il faut un stockage serveur (`architecture.md`). La charge est faible (quelques foyers de proches), une seule personne développe, maintient et héberge sur le NAS. Le cluster du NAS fait déjà tourner l'opérateur **CloudNativePG** (CNPG), qui crée des bases PostgreSQL, gère leurs volumes et leurs sauvegardes. Les règles du menu et de la liste existent déjà en JavaScript (`prototype/assemble/etat.js`). Le seul backend actuel, `veggie-planner-api/` (FastAPI), ne sert qu'à l'import d'une recette depuis une URL, sorti de la V1.

## Décision

Un backend Node, en JavaScript, avec Fastify, et une base **PostgreSQL** tenue par CloudNativePG : le chart déclare son propre `Cluster` CNPG, avec ses sauvegardes (ADR 0008). Le serveur s'y connecte avec `pg` (node-postgres). `veggie-planner-api/` sort du chart Helm et du dépôt ; il reste dans l'historique git jusqu'au retour de l'import.

## Conséquences

- Les règles d'`etat.js` tournent côté serveur sans réécriture (ADR 0003) ; un seul langage et un seul outil de test (Vitest) pour tout le dépôt.
- Volumes, sauvegardes continues et restauration à un instant donné sont pris en charge par CNPG, comme pour les autres services du NAS : rien à écrire dans l'application pour sauvegarder.
- Les gestes d'un même foyer doivent être mis en file : chaque transaction verrouille la ligne de son foyer (`SELECT … FOR UPDATE`) avant d'appliquer la règle (`specs/donnees.md`). Deux foyers ne se gênent pas.
- Le développement et les tests demandent un PostgreSQL : un `compose.yaml` en fournit un en local, et la CI un service `postgres` (`specs/donnees.md`, `specs/deploiement.md`).
- Aucun module natif : l'image n'a plus de contrainte de plateforme.
- Les issues de l'import (#15, #16, #17) n'ont plus de code où s'appliquer dans la V1.

## Options écartées

- **SQLite** (`better-sqlite3`, un fichier sur un volume local) : d'abord retenue pendant le cadrage, puis remplacée le jour même à la demande de la personne. Plus simple dans l'application, mais à l'écart de l'outillage du NAS : volume local à choisir, sauvegarde par copie de fichier à écrire et à surveiller, module natif dans l'image.
- **Étendre le FastAPI existant** : il garde l'import à portée, mais les règles seraient à réécrire en Python, avec deux langages et deux jeux de tests à tenir d'accord.
- **PocketBase** : un service tout fait, avec le temps réel, mais il a sa propre authentification, à contourner pour lire les en-têtes d'Authelia, et il impose où vivent les règles.
