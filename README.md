# Cambuse

Le menu et la liste de courses d'un foyer, partagés entre ses personnes et leurs appareils, en direct. Une recette, c'est un nom et ses ingrédients ; on met des plats au menu, leurs ingrédients rejoignent la liste de courses, on marque un plat cuisiné d'un tampon daté. Né pour un foyer végétarien lillois, ouvert à des foyers de proches. Hébergé sur un NAS, derrière Authelia.

Références : `PRODUCT.md` (le produit), `DESIGN.md` (l'interface), `architecture.md` (la technique, avec `specs/` et `docs/adr/`), `taches-refonte.md` (l'avancement).

## Ce qu'il faut

- Node 24 et npm.
- Docker (PostgreSQL de développement, et la pile Traefik + Authelia locale).

## Démarrer

```bash
npm install
npm run base      # PostgreSQL 18 en local (compose.yaml), une fois par session
npm run dev       # l'application sur http://localhost:5173, le serveur sur http://localhost:3000
```

En développement, il n'y a pas d'Authelia : `CAMBUSE_DEV_USER` (par défaut `alex`) tient lieu de l'en-tête `Remote-User`, et les foyers viennent de `foyers.dev.yaml` (Alex et Sam dans le foyer d'origine, qui reçoit les 26 recettes de départ ; Lou dans un foyer vide). `CAMBUSE_DEV_USER=lou npm run dev` pour être Lou.

## Commandes

| Commande | Rôle |
|---|---|
| `npm run dev` | Vite et le serveur ensemble |
| `npm test` | Vitest, tout le dépôt (demande `npm run base`) ; `npm test -- regles` pour une brique |
| `npm run jetons` | aucune couleur, police ni taille hors des jetons (design system et `app/src`) |
| `npm run build` | le build de `app/` dans `dist/` |
| `npm start` | le serveur, qui sert `dist/` (comme dans l'image) |
| `npm run authelia:preparer` | prépare la pile locale Traefik + Authelia (voir plus bas) |
| `npm run exporter-depart` | exporte la bibliothèque du foyer local (recettes, enseignes, basiques, garde-manger) dans `exports/`, hors du dépôt, pour la semer en production |
| `npm run ancienne` | l'application d'avant la refonte, jusqu'à la bascule |

## Tester avec Authelia, comme sur le NAS

La pile locale reproduit le chemin de production : Traefik efface tout `Remote-User` envoyé par le navigateur, délègue l'authentification à Authelia, puis passe la requête à l'image de l'application (en production, avec PostgreSQL).

```bash
npm run base
npm run authelia:preparer                         # votre identifiant Authelia, votre prénom, un mot de passe
docker compose --profile authelia up -d --build --force-recreate
```

Puis ouvrir **https://cambuse.localhost/** (Chrome ou Firefox ; pour Safari, ajouter `127.0.0.1 cambuse.localhost auth.cambuse.localhost` à `/etc/hosts`). Le certificat est celui de Traefik : le navigateur demande une fois de l'accepter, pour `cambuse.localhost` puis pour `auth.cambuse.localhost` (avec `mkcert` installé, le script en fait de vrais certificats locaux). Authelia demande l'identifiant et le mot de passe saisis au script ; l'application s'ouvre sur le foyer d'origine.

- Garder le mot de passe du NAS : copier l'empreinte de votre entrée du `users_database.yml` du NAS dans `authelia/local/users_database.yml`.
- Utiliser l'Authelia du NAS lui-même : mode `nas` du script, puis `docker compose --profile nas up -d --build --force-recreate`. L'application tourne alors sous un nom de votre domaine (ajouté à `/etc/hosts`), que l'Authelia du NAS doit autoriser.
- Ajouter une personne : l'ajouter à `authelia/local/foyers.yaml` (et à `users_database.yml`), puis `docker compose --profile authelia restart app authelia`.
- Arrêter : `docker compose --profile authelia down` (les données restent dans les volumes Docker).

Vérifications faites à la main : sans session, la page renvoie vers Authelia et l'API répond 401 ; un `Remote-User` forgé n'a aucun effet ; le flux SSE passe Traefik en direct.

## Structure

```
app/                  client React (Vite) : composants (le design system porté), état du foyer, pages
serveur/              Fastify : donnees/ (PostgreSQL, migrations, départ), identite/, synchro/, routes
regles/               règles du menu et de la liste, partagées par le client et le serveur
design-system/        jetons, feuilles et fonctions des composants : la source des styles
helm/cambuse/         le chart : une image, un Cluster CloudNativePG, les middlewares Traefik
authelia/             la configuration Traefik de la pile locale (authelia/local/ : générée, hors du dépôt)
compose.yaml          PostgreSQL de développement, et la pile locale (profils authelia et nas)
foyers.dev.yaml       les foyers de développement
src/, veggie-planner-api/   l'application d'avant la refonte, retirée à la bascule
```

## Foyers et personnes

Authelia authentifie ; l'application lit seulement l'en-tête `Remote-User` et le cherche dans `foyers.yaml` :

```yaml
foyers:
  - id: wazemmes            # minuscules, chiffres et tirets ; ne change plus
    depart: origine         # facultatif : sème les recettes de départ s'il est vide
    personnes:
      - identifiant: alex   # le nom d'utilisateur Authelia
        prenom: Alex
```

Une personne n'appartient qu'à un foyer. Une personne connectée mais absente du fichier voit « Aucun foyer ». Sur le NAS, la liste vient des values Helm (`foyers`), hors du dépôt ; un changement redémarre le pod.

## Déployer sur le NAS

Une image `ghcr.io/fait-maison/cambuse` (construite par la CI après les tests) et le chart `helm/cambuse` :

```bash
helm upgrade --install cambuse helm/cambuse -f /chemin/hors/du/depot/values-nas.yaml
```

Values à fournir (exemple dans `values.yaml`) : `foyers`, `deconnexionUrl`, `ingress.enabled` et `ingress.host`, `authelia.middleware` (le middleware Authelia de Traefik) ou `authelia.adresse`, et pour les sauvegardes `postgres.sauvegarde` (plugin Barman Cloud et son `ObjectStore`, ou `barmanObjectStore`). L'opérateur CloudNativePG doit être installé ; le chart déclare le `Cluster` (base `cambuse`) et la sauvegarde de chaque nuit.

À vérifier au premier déploiement : `curl -H "Remote-User: sam" https://…` sans session est renvoyé vers Authelia ; avec la session d'Alex, `GET /api/moi` répond Alex même avec `-H "Remote-User: sam"` ; le flux tient plus de 10 minutes ; une sauvegarde existe le lendemain.

**Restaurer une sauvegarde** : déclarer un nouveau `Cluster` CloudNativePG dont `bootstrap.recovery` pointe la sauvegarde (et, au besoin, l'instant voulu), puis faire pointer l'application dessus (`postgres.existingSecret` : le secret `<cluster>-app`).
