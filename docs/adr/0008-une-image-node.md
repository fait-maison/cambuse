# ADR 0008 : une seule image Node, une base CloudNativePG, migrations au démarrage

- **Statut** : acceptée
- **Date** : 22 novembre 2026
- **Briques** : `deploiement`, `donnees`, `api`

## Contexte

Aujourd'hui, deux images : le frontend (Nginx) et le backend d'import (FastAPI), que la CI ne construit pas. Le chart Helm déclare les deux, avec un ingress qui envoie `/api` au backend. L'hébergement est le cluster du NAS, derrière Authelia, avec **Traefik** comme contrôleur d'ingress et l'opérateur **CloudNativePG**. La V1 refondue a un backend Node et PostgreSQL (ADR 0001), un flux SSE (ADR 0005) et des adresses de page (ADR 0006). Aucune donnée réelle n'est à migrer ; le foyer d'origine a ses données de départ (26 recettes, 6 enseignes, 4 basiques).

## Décision

- **Une image** `ghcr.io/fait-maison/veggie-planner`, sur Node 24 (LTS) : Fastify sert l'API, le flux SSE et les fichiers du build, sans Nginx.
- **Chart Helm** : un Deployment (une réplique, stratégie Recreate), un service, un ingress Traefik derrière Authelia (middleware `forwardAuth`), une ConfigMap pour `/config/foyers.yaml`, un `Cluster` CNPG pour la base et sa `ScheduledBackup`. L'application n'a plus de volume. Le backend d'import et l'autoscaling sortent du chart.
- **Migrations** : des fichiers SQL numérotés, appliqués au démarrage, chacun dans une transaction, sous un verrou consultatif (deux pods ne migrent jamais ensemble).
- **Sauvegardes** : par CNPG, archivage continu des journaux et sauvegarde complète chaque nuit vers le stockage d'objets configuré sur le NAS, 14 jours gardés ; restauration à un instant donné dans un nouveau `Cluster`.
- **Données de départ** : un JSON du foyer d'origine, en minuscules, semé une fois dans le foyer marqué `depart: origine` dans `foyers.yaml`, s'il est vide.
- **CI** : `verifier-jetons`, les tests (avec un service PostgreSQL) et le build, puis l'image (amd64 et arm64) et, sur un tag, le chart.

## Conséquences

- Un seul conteneur applicatif et un seul service ; l'ingress n'a plus de règle `/api`, et le SSE ne traverse que Traefik.
- Une seule réplique, en Recreate : la diffusion des gestes se fait en mémoire (ADR 0005). Le service est coupé quelques secondes à chaque mise à jour, c'est accepté. Plusieurs répliques demanderaient une diffusion par `LISTEN/NOTIFY` : la base le permet, rien ne le demande aujourd'hui.
- Plus de sauvegarde à coder ni de volume à choisir : une panne ne perd au pire que les dernières secondes non archivées. Le stockage d'objets qui reçoit les sauvegardes doit être lui-même sauvegardé hors du cluster.
- Une migration ratée est annulée en entier (le DDL de PostgreSQL est transactionnel) ; la restauration à un instant donné couvre le reste.
- Fastify sert le statique un peu moins bien que Nginx ; c'est sans effet à cette échelle (fichiers hachés en cache long, compression).

## Options écartées

- **Deux images (Nginx et Node)** : deux images à construire, deux services, et un proxy de plus sur le chemin du SSE.
- **Une base PostgreSQL partagée avec d'autres services du NAS** : un `Cluster` de moins, mais des sauvegardes et des mises à jour liées à d'autres applications. Le chart garde l'option (`postgres.existingSecret`).
- **Docker Compose** : plus simple hors Kubernetes, mais le chart et la CI qui le publie seraient à jeter.
