# Veggie Planner – Notes pour Claude

## Projet

Application web de planification des repas et de gestion des courses, née pour un foyer végétarien lillois et ouverte à des foyers de proches. Ce n'est pas une application de recettes : une recette, c'est un nom et ses ingrédients. Les plats de la semaine ne sont attribués à aucun jour (on y pioche au jour le jour), et aucune photo n'est à gérer, ni par recette ni par ingrédient.

## Documents de référence

- `PRODUCT.md` : **seule référence produit** (gabarit impeccable) : publics, objectifs, fonctions et priorités, parcours, contraintes, hors périmètre. Ne pas recréer de PRD séparé : l'ancien (`food-planner-prd.md`, dans l'historique git) y a été fusionné.
- `DESIGN.md` : règles visuelles et éditoriales, au format impeccable. Fil conducteur « La boîte à fiches » et guidelines sans valeurs (étape 5) ; les valeurs viendront aux étapes 6 et 10. En annexe, les constats (pistes, moodboard, point de départ).
- `architecture.md` : la carte technique de la refonte (étape 9) : décisions, briques, dépendances, ordre de construction, conventions communes ; en fin de document, l'état constaté avant la refonte.
- `specs/` : une spec par brique (`regles`, `donnees`, `identite`, `api`, `synchro`, `composants`, `etat-client`, `pages`, `deploiement`).
- `docs/adr/` : une ADR par choix structurant (0001 à 0008).
- `taches-refonte.md` : le découpage en tâches (T1 à T28, points de contrôle), suivi dans ce fichier (pas d'issues GitHub pour l'instant).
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

Actuelle, jusqu'à la bascule (tâche T28) ; la cible de la refonte est dans `architecture.md` : React et Vite dans `app/` avec wouter, Fastify et PostgreSQL (`pg`, CloudNativePG sur le NAS, `compose.yaml` en local) dans `serveur/`, règles partagées dans `regles/`, Vitest, une seule image Node 24.

- **Frontend** : React 18 + Vite 5, sans routeur (la page courante est un état de `App.jsx`)
- **Styles** : CSS-in-JS avec design tokens (`src/tokens.js`) dans l'app actuelle ; la refonte passe aux feuilles de style avec jetons de `design-system/` (`architecture.md` point 5)
- **Backend d'import** : `veggie-planner-api/` (FastAPI + recipe-scrapers), sert uniquement à importer une recette depuis une URL (`POST /api/import`) ; sorti de la V1, retiré du dépôt à la bascule
- **Runtime** : Nginx (image Docker multi-stage) ; API sur le port 8000
- **CI/CD** : GitHub Actions → GHCR (`ghcr.io/fait-maison/veggie-planner`). L'image `veggie-planner-api` n'est pas construite par la CI

## Commandes

Celles de l'application actuelle ; la tâche T1 les remplace par `npm run dev` (Vite et serveur), `npm test`, `npm run jetons`, `npm run build`, `npm start` (`architecture.md`, conventions communes).

```bash
npm run dev      # dev server sur http://localhost:5173
npm run build    # build de production dans dist/
npm run preview  # prévisualiser le build

# backend d'import, sur http://localhost:8000
cd veggie-planner-api && pip3 install -r requirements.txt && python3 -m uvicorn main:app --reload
```

## Structure

```
src/
├── components/   # Header, Card, Button, Panel
├── pages/        # PlanningPage, RecettesPage, CoursesPage, EnseignesPage, HistoriquePage
├── data/         # demoData.js, defaultEnseignes.js (seed localStorage au premier lancement)
├── hooks/        # useLocalStorage
├── utils/        # generateShoppingList (dédoublonnage, tri fr), distributeByEnseigne
├── tokens.js     # design tokens (couleurs, spacing, radius, shadows)
└── App.jsx       # navigation, état partagé (recettes, plats choisis, récurrents, enseignes, garde-manger, historique)
design-system/        # jetons, composants, catalogue (étape 10)
specs/                # une spec par brique de la refonte (étape 9)
docs/adr/             # décisions d'architecture (étape 9)
prototype/assemble/   # prototype assemblé (étape 12, figé) ; etat.js = règles du menu et de la liste
veggie-planner-api/   # backend d'import de recettes
helm/veggie-planner/  # chart Helm (frontend + backend)
```

## Déploiement

- **Docker** : frontend sur le port 80 (Nginx), backend sur le port 8000
- **Helm chart** : `helm/veggie-planner/` (ClusterIP, ingress désactivé par défaut ; l'ingress envoie `/api` au backend)
- **Hébergement** : le cluster du NAS, ingress Traefik, derrière Authelia ; la refonte y ajoute une base PostgreSQL par l'opérateur CloudNativePG

```bash
helm lint helm/veggie-planner/
helm template veggie-planner helm/veggie-planner/
helm install veggie-planner helm/veggie-planner/ --set ingress.enabled=true
```

## État de l'application (novembre 2026)

- En place : planning (« Ma liste »), bibliothèque (recherche, favoris, ajout manuel, import d'URL, édition des ingrédients, suppression), liste de courses (dédoublonnage, récurrents, ajout manuel, cases à cocher, répartition par enseigne au glisser-déposer), garde-manger, enseignes, historique (archiver, reprendre).
- Pas encore : foyers et comptes (#5), version téléphone (#4), marquer un plat cuisiné et trier la bibliothèque par dernière fois cuisinée. La refonte remplace la semaine par un menu continu et une liste de courses stockée (voir `architecture.md`) : la liste, les récurrents (devenus basiques) et l'historique sont à refaire. Les suggestions de recettes sont écartées (novembre 2026) : pas d'IA dans l'usage du produit.
- L'application n'a encore jamais servi au quotidien : aucune donnée réelle à migrer.
- Le détail fonction par fonction est dans `PRODUCT.md` (section Capabilities and Constraints).

## Gestion du backlog

- Repo GitHub : `fait-maison/veggie-planner`
- Projet GitHub : `https://github.com/orgs/fait-maison/projects/1`
- `gh` est authentifié avec le compte `ClementineYadro`
- Un workflow GitHub ajoute automatiquement toute nouvelle issue au projet — **ne pas faire `gh project item-add` manuellement**
- Authentification : Authelia (SSO sur le NAS) — pour toute feature nécessitant de l'auth ou de l'isolation par utilisateur, s'appuyer sur Authelia via reverse proxy plutôt que de réimplémenter un système d'auth. La création des comptes se fait dans Authelia ; le rattachement à un foyer, dans `foyers.yaml` (values Helm, hors du dépôt public en production), sans écran dans l'application

## Notes

- Données en localStorage, par navigateur, dans l'application actuelle ; la refonte passe à PostgreSQL côté serveur, foyers déclarés dans `foyers.yaml` (`architecture.md`)
- `demoData.js` sert uniquement de seed au premier lancement (si localStorage vide) : ce sont les recettes du foyer d'origine. Un nouveau foyer démarrera à vide
- Source de protéines : retirée de l'interface (mars 2026) puis des exigences (novembre 2026) ; le champ `protein` subsiste dans les recettes de départ
- Saisonnalité et fonctionnement hors connexion : hors périmètre
- Clés localStorage : `veggie-recipes`, `veggie-selected`, `veggie-recurring`, `veggie-checked`, `veggie-enseignes`, `veggie-pantry`, `veggie-history`
- Écriture inclusive (point médian)
