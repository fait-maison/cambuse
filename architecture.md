# Architecture technique — Veggie Planner

> La carte technique de Veggie Planner : l'état constaté dans le dépôt en novembre 2026, ce que prévoyait l'ancien PRD (`food-planner-prd.md`, dans l'historique git), et les questions que la refonte ouvre. Le cadrage complet (briques, specs, ADR) viendra à l'étape 9 de la méthode (`methode-design-site-lila.md`).

## État actuel (constaté dans le dépôt, novembre 2026)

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

## Exigences de `PRODUCT.md` qui pèsent sur la technique

- Affichage initial en moins de 2 secondes, interactions en moins de 500 ms.
- WCAG 2.1 AA.
- Chrome, Firefox, Safari et Edge, dernières versions stables.

## Ce que la refonte change (à trancher à l'étape 9)

1. **Comptes de proches** : l'authentification passe par Authelia en reverse proxy, qui transmet l'identité de la personne dans un en-tête (`Remote-User`). Pas d'authentification propre à l'application (issue #5). Les comptes sont créés, et chaque personne rattachée à son foyer, hors de l'application, par un membre du foyer d'origine : l'application lit ce rattachement, sans doute via les groupes Authelia (en-tête `Remote-Groups`).
2. **Données partagées entre appareils** : le menu se prépare aussi chacun·e sur son appareil, et les courses aussi. Le `localStorage`, même préfixé par personne comme le propose l'issue #5, ne le permet pas : il faut un stockage côté serveur. Le modèle est décidé (novembre 2026) : des **foyers indépendants**, chacun avec ses recettes, ses enseignes, son menu et sa liste ; dans un foyer, tout est commun, idéalement mis à jour en direct sur tous les appareils. Un nouveau foyer démarre à vide : les données de départ actuelles (26 recettes, 6 enseignes, 4 produits basiques) deviennent celles du foyer d'origine. À trancher : le stockage, la synchronisation en direct, la lecture du foyer d'une personne, et plus tard la consultation des recettes des autres foyers.
3. **Téléphone** : l'application doit marcher aussi bien sur téléphone qu'à l'ordinateur (issue #4). Pas besoin de fonctionner sans connexion.
4. **Adresses** : sans routeur, aucune page n'a d'adresse propre. Le zoning (étape 7) fixe quatre pages (Cette semaine, devenue Au menu aux wireframes, Courses, Recettes, Foyer) et trois écrans qui s'ouvrent depuis elles (Semaines passées, devenues l'historique, la fiche d'une recette, l'ajout d'une recette). Chacun gagnerait une adresse, ne serait-ce que pour le bouton retour du téléphone ou pour envoyer une fiche à l'autre personne du foyer : à trancher à l'étape 9.
6. **Menu continu, plats cuisinés datés, liste stockée** (décidé aux wireframes, 19 novembre 2026, à la place de la semaine) :
   - **Menu** : l'ensemble des recettes au menu, sans semaine. Marquer un plat cuisiné l'en retire et enregistre un événement daté (recette, jour, personne). L'historique est le journal de ces événements ; la dernière date d'une recette sert au tri de la bibliothèque ; les 6 derniers s'affichent dans Au menu. Enlever le tampon supprime l'événement et remet la recette au menu.
   - **Liste de courses** : elle n'est plus calculée à partir des plats choisis (`generateShoppingList` aujourd'hui), elle devient une donnée stockée et partagée : des articles avec leur état (à prendre, pris), leur enseigne et leur origine (un ou plusieurs plats, basique, ajout à la main). L'origine sert à retirer, quand un plat quitte le menu, ses ingrédients encore à prendre qui ne servent à aucun autre plat ; un article qui a aussi été ajouté à la main ou comme basique reste. Mettre un plat au menu ajoute ses ingrédients absents de la liste et du garde-manger ; « Ajouter les basiques » ajoute les basiques absents ; « Retirer les articles pris » supprime les articles pris.
   - **Casse** (décidée au design system, 19 novembre 2026) : les noms de recettes et les ingrédients (donc articles, basiques, garde-manger) sont mis en minuscules à l'enregistrement, côté application ; le dédoublonnage compare alors des formes identiques. Les données de départ du foyer d'origine sont à passer en minuscules.
   - **Clés actuelles** : `veggie-selected` (plats choisis), `veggie-checked` (cases cochées) et `veggie-history` (semaines archivées) changent de sens ; `veggie-recurring` devient la liste des basiques ; le champ favori des recettes disparaît. Le foyer n'a pas de nom (20 novembre 2026) : les personnes qui le composent, lues dans Authelia, suffisent. Aucune donnée réelle à migrer.
7. **Backend d'import** : l'import d'une recette depuis une URL sort de la V1 refondue (`PRODUCT.md`, 19 novembre 2026). `veggie-planner-api/` ne sert plus à la V1 ; le garder pour plus tard ou le retirer du chart Helm et du dépôt : à trancher à l'étape 9. Les issues #15, #16 et #17, qui portent sur l'import, sont sans objet pour la V1.
8. **Logique du menu et de la liste** (prototype assemblé, 20 novembre 2026) : `prototype/assemble/etat.js` écrit les règles de `DESIGN.md` (« Le menu et la liste ») en fonctions qui modifient un état : origines des articles, garde-manger, basiques, rattachements aux enseignes, journal des plats cuisinés. Il ne tranche ni le stockage ni la synchronisation (étape 9), mais peut servir de spécification exécutable pour le serveur ou pour l'application.
5. **Styles** (décidé au design system, étape 10) : des **feuilles de style avec jetons**, à la place des styles en ligne et de `src/tokens.js`. Les styles en ligne ne permettent ni le survol, ni le focus visible, ni les requêtes de conteneur, ni le mode sombre par `light-dark()`, ni la réduction des animations. Le design system vit dans `design-system/`, selon la structure de la méthode : `styles/tokens.css` (le seul fichier où s'écrit une valeur), `styles/base.css`, un fichier par composant dans `styles/composants/`, `js/composants.js` (une fonction par composant), `js/formats.js`, `js/icones.js`, `outils/verifier-jetons.mjs`, et le catalogue `index.html`, autonome, sans build. L'application importera ces feuilles telles quelles, sans les recopier ; chaque fonction de `composants.js` deviendra un composant React qui produit le même HTML (mêmes classes, mêmes attributs d'état).

## Questions techniques ouvertes

- **Backend d'import sans problème de CORS** (question de l'ancien PRD) : réglée par le backend FastAPI servi sous `/api`, sur le même domaine que le frontend.
- **Limites du `localStorage`, environ 5 Mo** (question de l'ancien PRD) : sans objet une fois les données côté serveur.
- **Coût des suggestions IA** (question de l'ancien PRD) : sans objet. Les suggestions, et toute IA dans l'usage du produit, sont écartées (`PRODUCT.md`, 19 novembre 2026). Il faut seulement garder, pour chaque recette, les dates où elle a été cuisinée, pour trier la bibliothèque.
- **Issues ouvertes** : ingrédients importés sans quantités (#15), traduits en français (#16), limite de débit sur le backend (#17), audit de sécurité (#18).
