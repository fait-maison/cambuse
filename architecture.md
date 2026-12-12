# Architecture technique — Cambuse

> La carte technique de la refonte, tranchée à l'étape 9 de la méthode (`methode-design-site-lila.md`), le 22 novembre 2026 : les décisions, les briques, leurs dépendances et l'ordre de construction. Chaque brique a sa spec dans `specs/`, chaque choix structurant son ADR dans `docs/adr/`, et le découpage en tâches est dans `taches-refonte.md`. En fin de document, l'état constaté avant la refonte, qui reste vrai jusqu'à la bascule.

## Décisions

| # | Sujet | Décision | ADR |
|---|---|---|---|
| 1 | Stockage serveur | Backend Node (Fastify, JavaScript) et PostgreSQL, tenu par CloudNativePG sur le cluster du NAS (`pg` côté serveur). `veggie-planner-api/` sort du chart et du dépôt jusqu'au retour de l'import d'URL. | [0001](docs/adr/0001-node-fastify-postgresql.md) |
| 2 | Modèle de données | Une table par entité, chaque ligne rattachée à son foyer ; clé normalisée des noms pour le dédoublonnage ; ingrédients d'une recette en liste JSON ordonnée. | [0002](docs/adr/0002-modele-en-tables.md) |
| 3 | Règles du menu et de la liste | `etat.js` devient `regles/`, partagé, en fonctions pures. Le client envoie des gestes (une route par geste) et les applique tout de suite ; le serveur les applique dans une transaction, sous le verrou de la ligne du foyer, et fait foi. | [0003](docs/adr/0003-regles-partagees.md) |
| 4 | Identité et foyer | Authelia authentifie, l'application lit `Remote-User`. Le rattachement des personnes aux foyers vit dans `foyers.yaml` (ConfigMap). `CAMBUSE_DEV_USER` en local. | [0004](docs/adr/0004-identite-foyers-yaml.md) |
| 5 | Synchronisation | Flux SSE par foyer, rattrapage par `Last-Event-ID`. Gestes à l'état voulu (« prendre », jamais « basculer ») ; pour une recette, le dernier enregistrement gagne, la saisie ouverte est avertie. | [0005](docs/adr/0005-synchro-sse.md) |
| 6 | Adresses | De vrais chemins avec wouter : `/menu`, `/menu/historique`, `/courses`, `/recettes`, `/recettes/:recette`, `/recettes/nouvelle`, `/recettes/:recette/modifier`, `/foyer`. La fiche a sa propre adresse, le retour la ferme. | [0006](docs/adr/0006-adresses-wouter.md) |
| 7 | Arborescence et portage | Un seul `package.json` : `app/`, `serveur/`, `regles/`, `design-system/` inchangé (`@ds`). Chaque fonction de `composants.js` devient un composant React au même HTML, vérifié par un test d'équivalence. | [0007](docs/adr/0007-arborescence-et-portage.md) |
| 8 | Déploiement | Une image Node 24 sert API, flux et build. Chart : une réplique, Recreate, ingress Traefik derrière Authelia, ConfigMap des foyers, `Cluster` CNPG avec sauvegarde chaque nuit et archivage continu (14 jours). Migrations au démarrage. CI : jetons, tests (service PostgreSQL), build, puis image. | [0008](docs/adr/0008-une-image-node.md) |

## Carte des briques

| Brique | Rôle | Dépend de | Spec |
|---|---|---|---|
| `regles` | Forme de l'état d'un foyer, lectures, un geste par action (ex-`etat.js`), pures et déterministes | `design-system` (`formats.js`, `pastille.js`) | [specs/regles.md](specs/regles.md) |
| `donnees` | Schéma PostgreSQL, migrations, charger un foyer, écrire la différence d'un geste sous le verrou du foyer, journal des gestes, données de départ | `regles` | [specs/donnees.md](specs/donnees.md) |
| `identite` | `foyers.yaml`, `Remote-User`, personnes du foyer, `/api/moi`, `CAMBUSE_DEV_USER` | `donnees` | [specs/identite.md](specs/identite.md) |
| `api` | Fastify : `/api/etat`, une route par geste, fichiers du build et repli `index.html`, en-têtes de sécurité | `regles`, `donnees`, `identite` | [specs/api.md](specs/api.md) |
| `synchro` | Flux SSE `/api/flux`, diffusion par foyer, rattrapage | `api` | [specs/synchro.md](specs/synchro.md) |
| `composants` | Le design system porté en React, au même HTML, avec le test d'équivalence | `design-system` | [specs/composants.md](specs/composants.md) |
| `etat-client` | État du foyer dans le navigateur, gestes appliqués tout de suite, confirmation, gestes des autres appareils | `regles`, `api`, `synchro` | [specs/etat-client.md](specs/etat-client.md) |
| `pages` | Routeur, coquille, Au menu, Historique, Courses, Recettes (fiche, saisie), Foyer | `composants`, `etat-client` | [specs/pages.md](specs/pages.md) |
| `deploiement` | Image, chart, ingress Traefik derrière Authelia, base CNPG et ses sauvegardes, CI, bascule (retrait de `src/` et de `veggie-planner-api/`) | toutes | [specs/deploiement.md](specs/deploiement.md) |

```
design-system
 ├─► composants ──────────────────────────────────┐
 └─► regles                                       │
      ├─► donnees ─► identite ─► api ─► synchro   │
      │                                    │      │
      └───────────────► etat-client ◄──────┘      │
                             └────────► pages ◄───┘
                                          └─► deploiement
```

### Ordre de construction

1. **Socle** : l'arborescence, Vitest et la CI (`npm run jetons`, `npm test`, `npm run build`) ; puis `regles`, tous ses scénarios verts.
2. **Serveur** : `donnees`, `identite`, `api`, `synchro`, chacun testé seul ; à la fin, un foyer se lit et se modifie par `curl`, et deux flux reçoivent les gestes.
3. **En parallèle dès le socle** : `composants`, composant par composant, chacun avec son test d'équivalence.
4. **Client** : `etat-client`, puis `pages` en tranches verticales, une page de bout en bout à la fois (Recettes et la saisie d'abord, qui nourrissent les autres ; puis Au menu et l'historique, Courses, Foyer).
5. **Mise en ligne** : `deploiement` (image, chart, Authelia), vérification sur le NAS, puis la bascule.

Le détail, tâche par tâche, avec critères d'acceptation et points de contrôle : `taches-refonte.md`. Fait le 22 novembre 2026 : T1 à T25 (tout sauf la mise en ligne sur le NAS, l'audit et la bascule).

## Arborescence cible

```
app/                  client React (Vite) : composants, pages, état du foyer
serveur/              Fastify : donnees/ (PostgreSQL, migrations, départ), identite/, synchro/, routes
regles/               règles du menu et de la liste, partagées
design-system/        inchangé, source vivante (alias @ds)
helm/cambuse/         chart : une image, Cluster CNPG, middlewares Traefik, ConfigMap des foyers
docs/adr/             décisions
specs/                une spec par brique
foyers.dev.yaml       foyers de développement
compose.yaml          PostgreSQL de développement et de test ; la pile locale Traefik + Authelia (profils)
authelia/             Traefik de la pile locale ; authelia/local/ généré par npm run authelia:preparer
package.json          un seul
```

`src/`, `veggie-planner-api/`, `index.html` et `vite.config.js` (racine) restent jusqu'à la bascule.

## Conventions communes aux briques

**Commandes** (après la mise en place du socle) :

```bash
docker compose up -d base   # PostgreSQL local (compose.yaml), une fois par session
npm run dev       # Vite (app/, http://localhost:5173) et le serveur (http://localhost:3000, CAMBUSE_DEV_USER=alex) ensemble
npm test          # Vitest, tout le dépôt (demande la base locale) ; npm test -- regles pour une brique
npm run jetons    # node design-system/outils/verifier-jetons.mjs
npm run build     # build Vite dans dist/
npm start         # le serveur, qui sert dist/ (comme dans l'image)
npm run authelia:preparer   # la pile locale Traefik + Authelia (README.md)
```

**Style** : JavaScript en modules ES, sans TypeScript ; noms en français (fonctions à l'infinitif, comme `etat.js` et `composants.js`) ; commentaires qui disent la règle ou la raison, pas le code ; textes de l'interface uniquement d'après `DESIGN.md`.

**Tests** : Vitest partout ; tests à côté du code (`*.test.js`) ; une règle qui change commence par son scénario ; les tests du serveur tournent sur un vrai PostgreSQL, un schéma jetable par fichier.

**Limites** :

- **Toujours** : tests verts et `npm run jetons` vert avant un commit ; reporter dans `PRODUCT.md`, `DESIGN.md` ou ici une décision prise en codant.
- **Demander d'abord** : une dépendance nouvelle, un changement de schéma ou de geste, toute modification de la CI, du chart ou du NAS.
- **Jamais** : de secret, d'adresse de base ni de `foyers.yaml` de production dans le dépôt (il est public) ; de valeur visuelle hors des jetons ; d'IA dans l'usage du produit.

## Ce que la technique porte des décisions produit

- **Foyers indépendants** : chacun ses recettes, ses enseignes, son menu et sa liste ; tout est commun dans un foyer et identique sur tous ses appareils, en direct. Un nouveau foyer démarre à vide ; les données de départ (26 recettes, 6 enseignes, 4 basiques) deviennent celles du foyer d'origine, en minuscules, semées une fois. Le foyer n'a pas de nom : ses personnes suffisent. Plus tard : consulter les recettes des autres foyers (le modèle en tables le permet).
- **Téléphone et ordinateur à égalité** (#4) ; pas de fonctionnement sans connexion.
- **Menu continu, plats cuisinés datés, liste stockée** (wireframes, 19 novembre 2026) :
  - **Menu** : les recettes au menu, sans semaine. Marquer un plat cuisiné l'en retire et enregistre un plat cuisiné daté (recette, jour, personne). L'historique est le journal de ces plats cuisinés ; la dernière date d'une recette sert au tri de la bibliothèque ; les 6 derniers s'affichent dans Au menu. **Enlever un tampon** supprime ce plat cuisiné ; la recette ne revient au menu que si c'était son dernier tampon et qu'il compte parmi les 6 derniers plats cuisinés ; sinon seule la date disparaît. La liste ne bouge pas (`PRODUCT.md`, cas limites).
  - **Liste de courses** : une donnée stockée et partagée, plus calculée à partir des plats choisis. Des articles avec leur état (à prendre, pris), leur enseigne et leurs origines (un ou plusieurs plats, basique, ajout à la main). Mettre un plat au menu ajoute ses ingrédients absents de la liste et du garde-manger ; le retirer retire ceux encore à prendre qui ne servent à rien d'autre ; « Ajouter les basiques » ajoute les basiques absents ; « Retirer les articles pris » supprime les articles pris.
  - **Casse** : noms de recettes et ingrédients (articles, basiques, garde-manger) en minuscules à l'enregistrement ; « carotte » et « carottes » sont le même article (`normaliserIngredient`). Enseignes en casse saisie.
- **Styles** (design system, étape 10) : des feuilles de style avec jetons, à la place des styles en ligne et de `src/tokens.js`, qui ne permettaient ni survol, ni focus visible, ni requêtes de conteneur, ni mode sombre par `light-dark()`, ni réduction des animations. L'application importe les feuilles de `design-system/` sans les recopier.
- **Import depuis une URL** : hors de la V1 (`PRODUCT.md`, 19 novembre 2026). `veggie-planner-api/` est retiré à la bascule ; s'il revient, ce sera une route du serveur Node ou un service à part, à décider alors.
- **Pas d'IA** dans l'usage du produit : les dates des plats cuisinés suffisent au tri de la bibliothèque.

## Exigences de `PRODUCT.md` qui pèsent sur la technique

- Affichage initial en moins de 2 secondes ; interactions en moins de 500 ms (d'où les gestes appliqués tout de suite côté client).
- WCAG 2.1 AA.
- Chrome, Firefox, Safari et Edge, dernières versions stables.
- Quelques foyers de proches, chacun utilisé par plusieurs personnes en même temps.

## Questions ouvertes

- **Le domaine** : `cambuse.ab-mania.org` d'après la personne, alors que le middleware Authelia du homelab renvoie vers `auth.abmania.org` ; les manifestes n'utilisent que `${DOMAIN_0}` (`deploiement/mise-en-ligne-nas.md`).
- **Sauvegardes hors du cluster** : pour démarrer, un instantané Longhorn chaque nuit ; un stockage S3 (MinIO sur le TrueNAS) reste à monter pour l'archivage continu.
- **Durée de vie du journal des gestes** : tout garder, proposé (`specs/donnees.md`).

Réglées : le déploiement passe par Flux, depuis le dépôt `ClementineYadro/homelab` (un `HelmRelease` qui tire le chart de `oci://ghcr.io/fait-maison/helm`, cert-manager `domain-0-le-prod`, le middleware Authelia `traefik-auth@kubernetescrd`, les foyers et la bibliothèque de départ dans un secret chiffré par sops ; procédure dans `deploiement/mise-en-ligne-nas.md`, 12 décembre 2026) ; pas d'environnement de staging (12 décembre 2026) : on essaie en local (`npm run dev`, ou la pile Traefik + Authelia de `compose.yaml`) avant de pousser en production ; l'ingress du NAS (Traefik) ; la base, son volume et ses sauvegardes (PostgreSQL tenu par CloudNativePG, à la place de SQLite, le 22 novembre 2026) ; le backend d'import sans CORS (même domaine, et il sort de la V1) ; les limites du `localStorage` (données côté serveur) ; le coût des suggestions IA (écartées) ; les modifications simultanées, dernier point ouvert des wireframes (ADR 0005).

---

## État constaté avant la refonte (novembre 2026)

Vrai jusqu'à la bascule (`specs/deploiement.md`).

### Frontend

- React 18 et Vite 5, en JSX, avec des hooks (dont `useLocalStorage`).
- Styles en CSS-in-JS (styles en ligne) qui lisent les jetons de `src/tokens.js`. Aucune media query.
- Pas de routeur : la page affichée est un état de `App.jsx` (`currentPage`). Aucune page n'a sa propre adresse.

### Données

- Tout est dans le `localStorage` du navigateur : rien n'est partagé entre appareils ni entre personnes.
- Clés : `veggie-recipes`, `veggie-selected`, `veggie-recurring`, `veggie-checked`, `veggie-enseignes`, `veggie-pantry`, `veggie-history`.
- Au premier lancement, `src/data/demoData.js` remplit la bibliothèque avec 26 recettes, `src/data/defaultEnseignes.js` crée 6 enseignes, et `App.jsx` crée 4 produits récurrents.
- Une recette contient : un identifiant, un nom, une liste d'ingrédients, une source (`Manuel`, `Import`…), un favori, et pour les recettes de départ une source de protéines, qui n'est plus une exigence. L'URL d'une recette importée n'est pas gardée.
- L'application n'a pas encore servi : aucune donnée réelle n'est à migrer.

### Backend d'import (`veggie-planner-api/`)

- FastAPI (Python 3.12), avec `recipe-scrapers` et `httpx`.
- `POST /api/import` : récupère le nom et les ingrédients d'une recette depuis une URL, pour tout site que reconnaît `recipe-scrapers`. `GET /api/health`.
- Le frontend l'appelle à l'adresse `VITE_API_URL` (`/api` dans l'image Docker, `.env.local` en développement). L'ingress du chart Helm envoie `/api` au backend : même domaine, pas de CORS.

### Déploiement

- Frontend : image Docker multi-stage (build Node 20, service Nginx sur le port 80), `ghcr.io/fait-maison/veggie-planner`.
- Backend : image `ghcr.io/fait-maison/veggie-planner-api` (port 8000), déclarée dans le chart Helm.
- Chart Helm `helm/veggie-planner/` : frontend et backend, services ClusterIP, ingress désactivé par défaut.
- CI GitHub Actions : construit et pousse l'image du frontend, publie le chart Helm sur les tags `v*.*.*`. **Constat : la CI ne construit pas l'image du backend.**
- Hébergement : sur le NAS (issue #5), où Authelia assure déjà l'authentification unique.

## Ce que prévoyait l'ancien PRD (mars 2026)

| Sujet | Ancien PRD | Aujourd'hui |
|---|---|---|
| Frontend | React 18+, hooks, CSS-in-JS avec jetons | Conforme |
| Backend | Aucun pour le MVP ; une API d'import d'URL (Should), puis l'API Claude pour les suggestions (Could) | Le backend d'import existe ; pas d'API de suggestions |
| Données | `localStorage`, migration envisageable vers Supabase ou Firebase pour synchroniser plusieurs appareils | `localStorage` |
| Hébergement | Statique (Vercel, Netlify ou GitHub Pages) | Docker sur le NAS |
| CI/CD | Déploiement automatique à chaque push (Vercel, Netlify) | GitHub Actions vers GHCR, chart Helm |
| Charge | Non critique, usage limité à un couple | Ouverture à des foyers de proches |
