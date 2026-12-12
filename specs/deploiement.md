# Spec : `deploiement`, l'image, le chart, la CI et la bascule

> Brique de la carte (`architecture.md`). Dépend de : toutes les autres. Décisions : ADR 0001, 0004, 0008. La CI (tests et jetons) se met en place dès la première tâche de la refonte ; l'image et le chart à la fin.

## Objectif

Construire, publier et faire tourner sur le cluster du NAS une seule image Node derrière Traefik et Authelia, avec sa base PostgreSQL tenue par CloudNativePG, ses sauvegardes et sa configuration des foyers ; tester tout à chaque push ; retirer l'ancienne application et le backend d'import à la bascule.

## Image

`Dockerfile` multi-stage, à la place de l'actuel :

1. `node:24-bookworm-slim` : `npm ci`, `npm run jetons`, `npm run build`, puis `npm prune --omit=dev` (les tests, qui demandent une base, tournent dans la CI avant la construction).
2. `node:24-bookworm-slim` : `serveur/`, `regles/`, `design-system/js/`, `dist/`, `node_modules/` de production ; utilisateur non root ; `EXPOSE 8080` ; `CMD ["node", "serveur/index.js"]` ; `HEALTHCHECK` inutile (sondes Kubernetes).

Aucun module natif : l'image se construit à l'identique pour amd64 et arm64. `.dockerignore` : `node_modules`, `src/`, `prototype/`, `benchmark/`, `moodboard/`, `pistes/`, `zoning/`, `wireframes/`.

## Chart Helm (`helm/cambuse/`)

| Gabarit | Contenu |
|---|---|
| `deployment.yaml` | 1 réplique, `strategy: Recreate` (diffusion en mémoire, ADR 0005) ; vivacité `GET /api/sante`, disponibilité `GET /api/pret` ; `securityContext` non root, système de fichiers en lecture seule (un `emptyDir` sur `/tmp`) ; `CAMBUSE_BASE` depuis la clé `uri` du secret de la base ; autres variables `CAMBUSE_*` depuis les values |
| `service.yaml` | ClusterIP, port 80 → 8080 |
| `ingress.yaml` | une seule règle `/`, `ingressClassName: traefik` ; l'annotation `traefik.ingress.kubernetes.io/router.middlewares` enchaîne les deux middlewares ci-dessous ; plus de règle `/api` |
| `middlewares.yaml` | deux `Middleware` Traefik : `sans-remote-user` (`headers.customRequestHeaders: { Remote-User: "" }`, qui efface l'en-tête venu du navigateur), puis l'authentification d'Authelia (`forwardAuth`, `authResponseHeaders: [Remote-User]`), ou le middleware Authelia déjà présent sur le NAS, nommé en value |
| `postgres.yaml` | un `Cluster` CNPG (`postgresql.cnpg.io/v1`) : base `cambuse`, propriétaire `cambuse`, `instances` et `storage.size` en values, classe de stockage par défaut du cluster ; CNPG crée le secret `<release>-postgres-app` (clé `uri`) ; sauvegardes vers le stockage d'objets en values |
| (dans `postgres.yaml`) | une `ScheduledBackup` CNPG chaque nuit (cron à six champs, en UTC : 2 h, soit 3 h à Paris en hiver), rétention 14 jours (sur l'`ObjectStore` du plugin Barman Cloud, ou `retentionPolicy` avec `barmanObjectStore`) |
| `secret-depart.yaml` | la bibliothèque de départ (`depart`, sortie de `npm run exporter-depart`), en secret, montée avec les foyers dans `/config` (volume projeté) ; `CAMBUSE_DEPART=/config/depart.json` |
| `configmap-foyers.yaml` | `foyers.yaml` depuis `.Values.foyers`, monté sur `/config` ; une annotation de somme de contrôle redémarre le pod quand il change |
| `networkpolicy.yaml` | le pod de l'application n'accepte que le trafic du contrôleur Traefik (espace de noms et étiquettes en values : `kube-system`, `app.kubernetes.io/name: traefik` par défaut) ; en option (`networkPolicy.postgres.enabled`), la base n'accepte que le pod de l'application, ses propres instances et l'opérateur CNPG |
| supprimés | `backend-deployment.yaml`, `backend-service.yaml`, `hpa.yaml`, tout volume de l'application |

Values nouvelles : `foyers` (la liste, voir `specs/identite.md`), `deconnexionUrl`, `postgres.{instances,taille,storageClass,imageName,sauvegarde}` (`sauvegarde` : `active`, `planning`, `methode` « plugin » avec `objectStore`, « barmanObjectStore » avec sa description, ou « volumeSnapshot » avec `volumeSnapshotClass` : un instantané Longhorn, sans stockage d'objets, qui reste sur le même disque), `depart`, `postgres.existingSecret` (pour pointer une base déjà en place au lieu de créer le `Cluster`), `ingress.{host,tlsSecretName,annotations}`, `authelia.middleware` (nom du middleware existant) ou `authelia.adresse` (pour en créer un ; le rendu échoue sans l'un des deux), `networkPolicy`. `backend.*` et `autoscaling.*` disparaissent. Le déploiement a aussi une sonde de démarrage (le serveur attend la base jusqu'à 60 s).

## Derrière Traefik et Authelia

- Traefik efface d'abord tout `Remote-User` envoyé par le navigateur (`sans-remote-user`), puis délègue l'authentification à Authelia (`forwardAuth`) et transmet le `Remote-User` de la réponse d'Authelia. Sans session, Authelia redirige vers sa page de connexion.
- Le service n'est pas exposé hors du cluster ; la NetworkPolicy n'autorise que Traefik à joindre le pod.
- `/api/flux` : Traefik transmet les réponses `text/event-stream` au fil de l'eau ; ne poser sur la route ni middleware `buffering`, ni `compress` qui ne laisserait pas passer `text/event-stream`. Ses délais par défaut n'ont pas de limite d'écriture : le flux vit tant que les battements (25 s) passent.
- Vérification à faire au premier déploiement, notée dans `README.md` : `curl -H "Remote-User: sam"` sans session Authelia est redirigé vers la connexion ; avec la session d'Alex, `GET /api/moi` répond Alex même avec `-H "Remote-User: sam"`.

## Base et sauvegardes (CloudNativePG)

- L'opérateur CNPG est déjà installé sur le cluster ; le chart ne déclare que le `Cluster` et sa `ScheduledBackup`.
- Une instance par défaut (`postgres.instances: 1`) : une panne du nœud coupe le service le temps que le pod revienne, c'est accepté ; `2` donne une bascule automatique sur une réplique.
- CNPG archive les journaux en continu et fait une sauvegarde complète chaque nuit vers le stockage d'objets configuré : on peut revenir à n'importe quel instant des 14 derniers jours.
- Restaurer (procédure dans `README.md`) : déclarer un nouveau `Cluster` dont le `bootstrap.recovery` pointe la sauvegarde et l'instant voulu, puis faire pointer l'application dessus (`postgres.existingSecret`) ou le renommer.
- La version majeure de PostgreSQL suit l'image du `Cluster` ; `compose.yaml` et la CI utilisent la même.

## La pile locale

`compose.yaml` reproduit le chemin du NAS sur un poste : l'image de production, Traefik et Authelia (profil `authelia`), ou Traefik seul devant l'Authelia du NAS (profil `nas`). `npm run authelia:preparer` écrit la configuration dans `authelia/local/` (hors du dépôt) : routes et middlewares Traefik identiques à ceux du chart, compte Authelia local, foyers, adresse de déconnexion. Mode d'emploi dans `README.md`.

## CI (`.github/workflows/`)

- `ci.yml`, appelé par `docker-build.yml` (push sur `main`, tags, pull requests) : `npm ci`, `npm run jetons`, `npm test` (avec un service `postgres` de la même version majeure, `CAMBUSE_BASE` pointé dessus), `npm run build`, `helm lint helm/cambuse`. Mis en place dès la première tâche de la refonte (au début, sans service `postgres` ni `helm lint` du nouveau chart).
- `docker-build.yml` : dépend du job de test ; construit et pousse `ghcr.io/fait-maison/cambuse` (amd64, arm64) sur `main` et les tags ; publie le chart sur les tags `v*.*.*` (inchangé).
- Plus aucune image `veggie-planner-api`.

## Bascule

Une fois les pages faites et vérifiées sur le NAS :

1. Retirer `src/`, `maquette-app-courses.jsx`, l'ancien `index.html` et `vite.config.js` de la racine (Vite a sa racine dans `app/`), et `veggie-planner-api/`. Ils restent dans l'historique git.
2. Mettre à jour `README.md` (démarrage avec `compose.yaml`, commandes, `foyers.yaml`, restauration d'une sauvegarde CNPG, vérification d'Authelia) et `CLAUDE.md` (Stack, Structure, Commandes, clés `localStorage` retirées).
3. Monter la version (`package.json`, tag `v1.0.0`).

## Tests et vérifications

`helm lint` et `helm template` en CI ; au premier déploiement : connexion par Authelia, en-tête usurpé refusé, flux tenu plus de 10 minutes, redémarrage du pod de l'application sans perte, sauvegarde CNPG de la nuit présente le lendemain, restauration essayée une fois dans un `Cluster` à part.

## Limites

- **Toujours** : faire passer les tests avant toute image ; garder une seule réplique de l'application tant que la diffusion est en mémoire.
- **Demander d'abord** : toute modification de Traefik, d'Authelia ou de CNPG sur le NAS ; la suppression de `src/` et de `veggie-planner-api/` (la bascule) ; un tag de version.
- **Jamais** : exposer le service sans Authelia ; mettre l'adresse ou le mot de passe de la base dans les values ou le dépôt ; commiter un `foyers.yaml` de production avec de vrais identifiants dans le dépôt public (les values de production restent hors du dépôt).

## Critères de réussite

- Un push sur `main` teste, construit et publie l'image ; un tag publie le chart.
- Sur le NAS, le foyer d'origine retrouve ses recettes après un redémarrage du pod, et une sauvegarde CNPG de la nuit existe.
- Un en-tête `Remote-User` envoyé par le navigateur n'a aucun effet.

## Questions ouvertes

- L'adresse de déconnexion d'Authelia (`deconnexionUrl`), donnée plus tard.
- Le middleware Authelia de Traefik déjà en place sur le NAS (son nom et son espace de noms), ou l'adresse d'Authelia pour en créer un.
- Le stockage d'objets qui reçoit les sauvegardes CNPG, et le secret de ses identifiants.
- Où vivent les values de production (`foyers`, `deconnexionUrl`, sauvegardes) : un fichier hors dépôt sur le NAS, proposé.
