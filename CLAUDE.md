# Cambuse – Notes pour Claude

## Projet

Le produit s'appelle **Cambuse** depuis le 12 décembre 2026 (Veggie Planner auparavant) : interface, docs, package, image `ghcr.io/fait-maison/cambuse`, chart `helm/cambuse`, variables `CAMBUSE_*`, base `cambuse`, pile locale `https://cambuse.localhost`. Le dépôt GitHub est devenu `fait-maison/cambuse` (l'ancienne adresse redirige). Gardent l'ancien nom : le dossier local, les planches figées, l'ancienne application (`src/`, `veggie-planner-api/`, clés localStorage `veggie-*`).


Application web de planification des repas et de gestion des courses, née pour un foyer végétarien lillois et ouverte à des foyers de proches. Ce n'est pas une application de recettes : une recette, c'est un nom et ses ingrédients. Les plats de la semaine ne sont attribués à aucun jour (on y pioche au jour le jour), et aucune photo n'est à gérer, ni par recette ni par ingrédient.

## Documents de référence

- `PRODUCT.md` : **seule référence produit** (gabarit impeccable) : publics, objectifs, fonctions et priorités, parcours, contraintes, hors périmètre. Ne pas recréer de PRD séparé : l'ancien (`food-planner-prd.md`, dans l'historique git) y a été fusionné.
- `DESIGN.md` : règles visuelles et éditoriales, au format impeccable. Fil conducteur « La boîte à fiches » et guidelines sans valeurs (étape 5) ; les valeurs viendront aux étapes 6 et 10. En annexe, les constats (pistes, moodboard, point de départ).
- `architecture.md` : la carte technique de la refonte (étape 9) : décisions, briques, dépendances, ordre de construction, conventions communes ; en fin de document, l'état constaté avant la refonte.
- `specs/` : une spec par brique (`regles`, `donnees`, `identite`, `api`, `synchro`, `composants`, `etat-client`, `pages`, `deploiement`).
- `docs/adr/` : une ADR par choix structurant (0001 à 0008).
- `taches-refonte.md` : le découpage en tâches (T1 à T28, points de contrôle), suivi dans ce fichier (pas d'issues GitHub pour l'instant) ; T1 à T25 faites.
- `docs/audit-securite.md` : l'audit de sécurité (T27), constats, corrections, recommandations restantes.
- `README.md` : démarrer, commandes, tester avec Authelia en local, foyers, déployer et restaurer.
- `methode-design-site-lila.md` : la méthode de design suivie pour la refonte.

Toute décision prise en conversation est reportée au fil de l'eau dans `PRODUCT.md`, `DESIGN.md` ou `architecture.md` (et sa spec ou son ADR).

## Refonte en cours

La refonte (issues #3 à #6) suit `methode-design-site-lila.md`, une conversation par étape. Skill `impeccable` dans `.claude/skills/impeccable` (copié du projet LILA).

| Étape | État |
|---|---|
| 1. Base produit (`PRODUCT.md`) | Close le 17 novembre 2026 |
| 2. Benchmark | Close le 18 novembre 2026 : planche figée dans `benchmark/`, quatre pistes reportées dans `PRODUCT.md` |
| 3. Moodboard | Close le 18 novembre 2026 : 14 références gardées, 8 écartées ; relevé reporté dans `DESIGN.md`, instantané figé dans `moodboard/` |
| 4. Premières pistes | D'abord sautée, puis rattrapée le 18 novembre 2026 pendant l'étape 5 : prototype rapide des trois fils conducteurs proposés, dans `pistes/` |
| 5. Guidelines (`DESIGN.md` sans valeurs) | Close le 19 novembre 2026 : fil conducteur « La boîte à fiches », polices et couleurs de la recette de la piste 3 comme point de départ de l'étape 6 |
| 6. Une piste, palette, typo | Close le 19 novembre 2026 : prototype « La boîte à fiches » d'après `DESIGN.md` (`prototype/`), comparaisons sur ses écrans ; retenus et reportés dans `DESIGN.md` : palette « Imprimé », Bricolage Grotesque, décalage rose léger, coins nets, taches à fond perdu, article pris barré d'un trait. Le prototype n'est pas figé : il sert de base aux étapes suivantes |
| 7. Navigation et zoning | Close le 19 novembre 2026 : périmètre tranché (foyers et comptes en Must ; garde-manger et historique dans la V1 ; plats et desserts, export PDF hors V1 ; import depuis une URL retiré de la V1 ; suggestions et IA écartées, Recettes se trie par dernière fois cuisinée) ; quatre pages dans l'ordre Cette semaine, Courses, Recettes, Foyer, onglets en bas au téléphone, barre en haut à l'ordinateur ; un plat cuisiné se marque dans Cette semaine. planche figée dans `zoning/` ; issues #15 à #17 (import) à revoir plus tard |
| 8. Wireframes | Close le 19 novembre 2026, planche figée dans `wireframes/` : composants fixés (fiche, feuille, ligne, bouton, champ, navigation), gestes par boutons visibles, confirmations en place, modification sur la fiche vierge, poignée à l'ordinateur ; les vrais textes s'écrivent dans les wireframes. La semaine est abandonnée : « Au menu » (plats à cuisiner, 6 derniers cuisinés), historique daté au jour, liste de courses continue vidée des articles pris, produits récurrents renommés « produits basiques ». Retirés ensuite : les favoris, tout texte d'aide à l'écran, le bouton Historique en haut d'Au menu. Zoning non retouché : les zones retirées gardent leur numéro |
| 9. Cadrage technique | Close le 22 novembre 2026 : backend Node (Fastify) et PostgreSQL tenu par CloudNativePG (SQLite d'abord retenu, puis remplacé), modèle en tables, règles partagées (`regles/`, ex-`etat.js`) avec gestes appliqués tout de suite et serveur qui fait foi, foyers déclarés dans `foyers.yaml` (seul `Remote-User` est lu), synchro SSE, dernier enregistrement gagne avec avertissement, adresses avec wouter, nouvelle arborescence en un package (`app/`, `serveur/`, `regles/`), une seule image Node derrière Traefik et Authelia, sauvegardes par CNPG. Carte dans `architecture.md`, specs dans `specs/`, ADR dans `docs/adr/`, tâches dans `taches-refonte.md` (pas d'issues GitHub pour l'instant) ; textes d'erreur proposés validés |
| 10. Design system | Close le 19 novembre 2026 (l'étape 9 est remise à plus tard) : échelle « affiche mesurée », couleurs d'états, mode sombre « Nuit bleutée », pastille calculée sur l'ensemble des ingrédients seul, mouvement « bref et franc », icônes grille 24 trait 1,75, surligneur à 45 %, onglets aux six encres d'ambiance pleines (complétés à l'étape 12) ; noms de recettes et ingrédients en minuscules à l'enregistrement (`PRODUCT.md`) ; styles en feuilles avec jetons (`architecture.md` point 5). Code dans `design-system/` (source vivante) ; catalogue publié puis figé |
| 11. Contenus éditoriaux | Abandonnée : les libellés et messages s'écrivent dans les wireframes (étape 8), d'après le Ton éditorial de `DESIGN.md` |
| 12. Prototype assemblé | Close le 22 novembre 2026, prototype figé : prototype statique et interactif dans `prototype/assemble/` (le design system importé tel quel par le lien `ds`), pas encore la refonte de l'app, qui attend le cadrage technique (étape 9). Décisions validées, dans `DESIGN.md` (« Tranché au prototype assemblé »), `PRODUCT.md` (cas limites, foyer sans nom) et `architecture.md` (point 8) ; trois séries de retours intégrées (tampon enlevé par une croix, glisser-déposer seul à l'ordinateur, onglets aux six encres, personnes du foyer en avatars, fiche longue qui défile avec la page) |

Planches publiées (artifacts privés claude.ai) :

- Benchmark (figé, ne plus republier) : https://claude.ai/artifact/CrTxva6SJjD3w4iw6uXxA4 — source dans `benchmark/` (captures dans `benchmark/shots/`)
- Moodboard : https://claude.ai/artifact/At55zEfqrpsK2ZUT76Jiaf — instantané figé dans `moodboard/index.html` (références et relevé embarqués, captures dans `moodboard/shots/`, s'ouvre sans connexion, ne se republie plus). La planche vivante garde sa base partagée (collection `refs`, document `releve/courant`)
- Pistes (étape 4 rattrapée) : https://claude.ai/artifact/WMC6coyTWwVDTHeqwqveKq — source dans `pistes/index.html` (page autonome : recettes du foyer d'origine, trois pistes, téléphone et ordinateur)
- Boîte à fiches (étape 6) : https://claude.ai/artifact/9e6iUCBqz1je56St8J5gah — source dans `prototype/index.html` (prototype de la piste avec tous les choix de l'étape 6, base des étapes suivantes ; planches de comparaison Palettes, Typo et effets, Fond de page, Liste de courses, choix marqués « Retenu »)
- Zoning (étape 7, figé, ne plus republier) : https://claude.ai/artifact/BodF5BTQGvY7Y81uNQ6Urj — source dans `zoning/index.html` (zones dans l'objet `ZONING` du script)
- Design system (étape 10, catalogue figé, ne plus republier) : https://claude.ai/artifact/6RZsXgPX6f78Dn6CyCMrNm — source dans `design-system/` (`styles/tokens.css` seul fichier de valeurs, `styles/composants/`, `js/composants.js`, `js/formats.js`, `js/icones.js`, `js/pastille.js`, catalogue `index.html` + `catalogue/`) ; vérifier avec `node design-system/outils/verifier-jetons.mjs` ; en local, `python3 -m http.server` dans `design-system/` (modules ES). Les fichiers de `design-system/` restent la source vivante : un manque trouvé ensuite s'y ajoute et se note dans `DESIGN.md`, sans republier le catalogue
- Prototype assemblé (étape 12, figé, ne plus republier) : https://claude.ai/artifact/91LzDPq3KWjuQRLFZY3fpJ — source dans `prototype/assemble/` (`donnees.js` données d'exemple, `etat.js` règles du menu et de la liste, `pages.js` une fonction par page, `prototype.js` gestes et visionneuse, `style.css` mise en page seulement ; `ds` est un lien symbolique vers `design-system/`). En local : `python3 -m http.server` à la racine du dépôt, puis `/prototype/assemble/`
- Wireframes (étape 8, figé, ne plus republier) : https://claude.ai/artifact/Vz5YGXPmibETUxZMumLhtn — source dans `wireframes/index.html` (données d'exemple en tête du script, composants dans `C`, pages, zones et notes dans `PAGES`, onglet États dans `ETATS`, points ouverts dans `OUVERTS`)

## Stack

La refonte est codée (tâches T1 à T25, 22 novembre 2026) et tourne à côté de l'ancienne application, qui reste jusqu'à la bascule (T28). Détail dans `architecture.md`, `specs/` et `README.md`.

- **Client** (`app/`) : React 19 + Vite 7, wouter pour les adresses ; le design system porté en React dans `app/src/composants/` (même HTML que `design-system/js/composants.js`, vérifié par `equivalence.test.jsx`) ; état du foyer dans `app/src/etat/` (gestes appliqués tout de suite, confirmés par le serveur, flux SSE) ; pages dans `app/src/pages/` ; mise en page dans `app/src/mise-en-page.css` (jetons seulement)
- **Règles** (`regles/`) : les gestes et lectures du menu et de la liste, purs, partagés par le client et le serveur
- **Serveur** (`serveur/`) : Fastify 5 ; PostgreSQL par `pg` (migrations SQL numérotées dans `serveur/donnees/migrations/`), identité par `Remote-User` et `foyers.yaml`, une route par geste, flux SSE `/api/flux`, sert `dist/`
- **Styles** : les feuilles de `design-system/` importées telles quelles ; police Bricolage Grotesque servie par l'application (Fontsource)
- **Tests** : Vitest partout (règles, base sur un schéma jetable, API, flux, équivalence des composants, parcours avec Testing Library)
- **Runtime** : une image Node 24 (`Dockerfile`), port 8080 ; CI : jetons, tests (service PostgreSQL), build et `helm lint` avant l'image (`.github/workflows/`)
- **Ancienne application** (jusqu'à la bascule) : `src/` (React, CSS-in-JS, localStorage), `npm run ancienne` ; `veggie-planner-api/` (import d'URL, hors V1)

## Commandes

```bash
npm run base                 # PostgreSQL 18 local (compose.yaml)
npm run dev                  # Vite (http://localhost:5173) et le serveur (http://localhost:3000, CAMBUSE_DEV_USER=alex)
npm test                     # Vitest, tout le dépôt (demande la base locale)
npm run jetons               # aucune couleur, police ni taille hors des jetons
npm run build                # build de app/ dans dist/
npm start                    # le serveur, qui sert dist/
npm run authelia:preparer    # pile locale Traefik + Authelia, puis : docker compose --profile authelia up -d --build --force-recreate → https://cambuse.localhost
npm run exporter-depart      # la bibliothèque du foyer local → exports/ (hors du dépôt), semée en production
npm run ancienne             # l'ancienne application
```

## Structure

```
app/                  # client React (Vite) : composants/, etat/, coquille/, pages/, mise-en-page.css
serveur/              # Fastify : donnees/ (PostgreSQL, migrations, départ), identite/, synchro/, gestes.js, app.js
regles/               # règles du menu et de la liste (ex-prototype/assemble/etat.js), partagées
design-system/        # jetons, composants, catalogue (étape 10) : source des styles
helm/cambuse/         # chart : une image, Cluster CloudNativePG, middlewares Traefik, ConfigMap des foyers
authelia/             # Traefik de la pile locale ; authelia/local/ généré (hors du dépôt)
compose.yaml          # PostgreSQL de développement ; pile locale (profils authelia, nas)
foyers.dev.yaml       # foyers de développement (Alex et Sam, Lou)
specs/, docs/adr/     # specs des briques et décisions (étape 9)
prototype/assemble/   # prototype assemblé (étape 12, figé)
src/, veggie-planner-api/, index.html, vite.config.js   # ancienne application, retirée à la bascule
```

## Déploiement

- **Image** : `ghcr.io/fait-maison/cambuse`, une seule (Node 24), construite par la CI après les tests
- **Helm chart** : `helm/cambuse/` (une réplique, Recreate ; ingress Traefik avec un middleware qui efface `Remote-User` puis Authelia ; `Cluster` CloudNativePG et sauvegarde de nuit ; foyers en values, hors du dépôt public)
- **Hébergement** : le cluster du homelab (Talos), géré par Flux depuis le dépôt `aBMania/homelab` (public, secrets chiffrés par sops ; `ClementineYadro/homelab` en est une fork, à ne pas prendre pour l'état réel) : Traefik, Authelia (comptes LLDAP, `Remote-User` = uid), cert-manager, CloudNativePG sur `local-data` (OpenEBS hostpath, sauvegardé par les instantanés ZFS de TrueNAS). Mise en ligne (T26) décrite dans `deploiement/mise-en-ligne-nas.md` ; PR fusionnées le 12 décembre 2026 : aBMania/homelab#1253 (app et règle Authelia, foyer et bibliothèque chiffrés) et #1254 (retrait de `veggie-planner`). Une modification des règles d'Authelia le redémarre : ~30 s de coupure pour toutes les apps derrière lui. Adresse : `https://cambuse.abmania.org` (`${DOMAIN_0}` = abmania.org)

```bash
helm lint helm/cambuse/
helm template cambuse helm/cambuse/
helm upgrade --install cambuse helm/cambuse/ -f values-nas.yaml   # values hors du dépôt
```

## État de l'application (novembre 2026)

- **En production depuis le 12 décembre 2026** : https://cambuse.abmania.org, un foyer (`maison`, deux personnes). Refonte codée le 22 novembre 2026 (T1 à T25) : Au menu, historique, Courses, Recettes, Foyer, foyers et comptes par Authelia, téléphone et ordinateur, synchronisation en direct. Audit de sécurité fait le 12 décembre 2026 (T27, `docs/audit-securite.md`, corrections à publier en 1.0.1). Reste la bascule (T28).
- Ancienne application, en place jusqu'à la bascule : planning (« Ma liste »), bibliothèque (recherche, favoris, ajout manuel, import d'URL, édition des ingrédients, suppression), liste de courses (dédoublonnage, récurrents, ajout manuel, cases à cocher, répartition par enseigne au glisser-déposer), garde-manger, enseignes, historique (archiver, reprendre).
- La refonte remplace la semaine par un menu continu et une liste de courses stockée (voir `architecture.md`). Les suggestions de recettes sont écartées (novembre 2026) : pas d'IA dans l'usage du produit.
- L'application n'a encore jamais servi au quotidien : aucune donnée réelle à migrer.
- Le détail fonction par fonction est dans `PRODUCT.md` (section Capabilities and Constraints).

## Gestion du backlog

- Repo GitHub : `fait-maison/cambuse` (renommé le 12 décembre 2026 ; `fait-maison/veggie-planner` redirige)
- Projet GitHub : `https://github.com/orgs/fait-maison/projects/1`
- `gh` est authentifié avec le compte `ClementineYadro`
- Un workflow GitHub ajoute automatiquement toute nouvelle issue au projet — **ne pas faire `gh project item-add` manuellement**
- Authentification : Authelia (SSO sur le NAS) — pour toute feature nécessitant de l'auth ou de l'isolation par utilisateur, s'appuyer sur Authelia via reverse proxy plutôt que de réimplémenter un système d'auth. La création des comptes se fait dans Authelia ; le rattachement à un foyer, dans `foyers.yaml` (values Helm, hors du dépôt public en production), sans écran dans l'application

## Notes

- Données : PostgreSQL côté serveur dans la refonte, foyers déclarés dans `foyers.yaml` ; localStorage par navigateur dans l'ancienne application
- Les recettes de départ (`src/data/demoData.js`) sont devenues `serveur/donnees/depart/origine.json` (minuscules), semées une fois dans le foyer `depart: origine`. Un nouveau foyer démarre à vide
- Source de protéines : retirée de l'interface (mars 2026) puis des exigences (novembre 2026) ; le champ `protein` subsiste dans les recettes de départ
- Saisonnalité et fonctionnement hors connexion : hors périmètre
- Clés localStorage de l'ancienne application : `veggie-recipes`, `veggie-selected`, `veggie-recurring`, `veggie-checked`, `veggie-enseignes`, `veggie-pantry`, `veggie-history`
- Écriture inclusive (point médian)
