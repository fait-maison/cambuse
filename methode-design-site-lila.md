# Méthode de design d'un site avec Claude Code : retour d'expérience

> **À l'attention de Claude Code.** Ce document décrit la méthode suivie pour concevoir le nouveau site de la LILA (Ligue d'Improvisation Lilloise Amateur), de la base produit jusqu'au prototype assemblé avec le design system. Il sert de **méthode à proposer**, pas de recette à appliquer telle quelle : adapte les étapes au projet de la personne avec qui tu travailles, et arrête-toi à la fin de chaque étape pour qu'elle tranche.

## Le contexte

- **Le projet** : refonte du site d'une association (agenda de spectacles, réservation, inscriptions). Une personne seule, développeuse, qui suivait en parallèle une formation au design, avec Claude Code dans VS Code.
- **La durée** : environ une semaine, de la base produit au prototype assemblé. Les maquettes et l'implémentation viennent ensuite.
- **Le principe** : chaque étape produit un livrable versionné dans le dépôt et, pour les planches visuelles, une page HTML publiée en artifact sur claude.ai. Chaque décision est reportée dans les deux documents de référence, `PRODUCT.md` et `DESIGN.md`.

## Les principes qui ont tenu toute la méthode

1. **Du produit vers le pixel, sans brûler d'étape.** On part de *pour qui et pourquoi*, puis le caractère, puis la structure (zoning), puis le contenu et les états (wireframes), puis les valeurs exactes (design system), et seulement ensuite les pages assemblées.
2. **Deux documents font foi.** `PRODUCT.md` dit le produit et ne prend aucune décision visuelle. `DESIGN.md` dit les règles visuelles et éditoriales. Toute décision prise sur une planche y est reportée au fil de l'eau, pas en fin de projet.
3. **Une planche = une page HTML.** Chaque étape visuelle (moodboard, palettes, zoning, wireframes, catalogue du design system) est une page HTML autonome, publiée en artifact claude.ai pour la regarder sur téléphone et la partager, et copiée dans le dépôt. Quand une planche est close, on en garde un **instantané figé** qu'on ne republie plus.
4. **Comparer sur le vrai.** Les essais de palette, de typo ou d'effets se font sur un vrai écran du prototype (l'accueil mobile), en ne surchargeant que les jetons. Les reconstitutions approximatives ont été refusées : elles ne permettent pas de juger.
5. **Quatre propositions au plus**, côte à côte, avec un en-tête compact pour voir les téléphones en pleine hauteur.
6. **Les mêmes numéros et les mêmes mots partout.** Une zone garde son numéro du zoning aux wireframes puis au design system. Les composants portent le nom choisi par la personne (« ticket aperçu », « ticket détaillé », « bloc format ») dans la planche, `DESIGN.md`, les specs et le code.
7. **Ce qui a été essayé puis écarté est noté**, avec la raison, pour ne pas le reproposer (exemples : un faux code-barres sur les billets, une couleur par format, une police feutre).
8. **Une conversation par étape**, reliée aux autres par `CLAUDE.md`, la mémoire de Claude Code et les documents de référence. Les faits métier viennent de la source qui fait foi (ici le wiki de l'association, lu via un serveur MCP), jamais de souvenirs.
9. **La personne décide.** Claude propose, montre et pose des hypothèses ; la personne tranche. Pas de commit sans son accord.

## Les étapes

| # | Étape | Livrable principal |
|---|---|---|
| 1 | Base produit | `PRODUCT.md` |
| 2 | Benchmark | planche `benchmark/` |
| 3 | Moodboard | planche `moodboard/` (avec tri) |
| 4 | Premières pistes visuelles | `prototype/<piste>/` |
| 5 | Guidelines de design | `DESIGN.md` (sans valeurs) |
| 6 | Une piste, puis palette et typo | `prototype/<piste>/`, planches `palettes/`, `typo-effets/` |
| 7 | Navigation et zoning | planche `zoning/` |
| 8 | Wireframes | planche `wireframes/` |
| 9 | Cadrage technique (en parallèle) | `architecture-technique.md`, `specs/`, `docs/adr/` |
| 10 | Design system | `design-system/` et son catalogue |
| 11 | Contenus éditoriaux | `contenus-editoriaux.md` |
| 12 | Prototype assemblé | `prototype/<piste>/` refait avec le design system |
| → | Ensuite | maquettes, puis implémentation |

### 1. Base produit : `PRODUCT.md`

- **But** : savoir pour qui on conçoit et pourquoi, avant toute image.
- **Entrées** : le site actuel, la documentation de l'association (wiki), les bilans, les outils existants.
- **Contenu** : contexte, raison d'être (objectif n° 1 et objectifs secondaires, critères de réussite de la V1, positionnement, principes produit), publics (principal, secondaires, qui fait vivre le site, hors cible), contexte d'utilisation (ici : sur téléphone, depuis Instagram, en plein jour), périmètre de la V1, origine des données, contraintes, ton, preuves, hors périmètre, questions ouvertes.
- **Règle** : aucune décision visuelle. Rester au niveau produit ; une piste technique s'écrit comme une piste (« sans doute »), sans la trancher.
- **Skill** : `impeccable`, qui attend un `PRODUCT.md` à son format et s'en sert ensuite pour toutes ses propositions.

### 2. Benchmark

- **But** : voir ce que font les sites comparables (ici, les autres ligues d'impro) : structure, agenda, réservation, ton.
- **Livrable** : une planche HTML avec captures et commentaires, publiée en artifact, instantané figé dans `benchmark/`.

### 3. Moodboard

- **But** : faire émerger les goûts de la personne, au-delà du secteur.
- **Comment** : une planche artifact avec une **base de données partagée** (capacité `db` des artifacts) : chaque référence a une URL, un nom, une capture, des tags, une note, qui l'a ajoutée (la personne ou Claude) et un avis oui / non. La personne trie ; Claude rédige une section « Ce qui revient », le relevé des goûts, refait quand la planche grossit.
- **Ce que ça a donné** : pas de « carré » (grilles orthogonales, blocs rectangulaires), pas de fluo, la lisibilité d'abord, des couleurs franches et chaudes, peu de couleurs par page, des formes arrondies ou penchées, l'esthétique billet / éphéméride.
- **Fin** : la collecte est close explicitement ; le relevé sert de base à la suite. Instantané figé dans `moodboard/`.

### 4. Premières pistes visuelles

- **Ce qu'on a fait** : quatre pistes de prototypes en HTML/CSS statique (accueil et page spectacle), chacune avec un « contrat de direction » rédigé via `impeccable` : une thèse, un univers propre, ce que la piste refuse.
- **Leçon** : c'était **trop tôt**. La personne a jugé être partie trop vite et a voulu un cadre d'abord. Ces pistes ont quand même servi : on y a relevé ce qui plaisait (une souche détachable, une pastille de lieu, des volets qui basculent) et ce qui était à écarter.
- **Conseil** : propose plutôt de passer directement à l'étape 5 et de ne prototyper qu'ensuite.

### 5. Guidelines de design : `DESIGN.md` sans valeurs

- **But** : poser un caractère et des règles qui rendent les prototypes suivants cohérents.
- **Règle clé** : **aucune couleur, police ni mesure exacte** à ce stade. Les guidelines viennent de `PRODUCT.md`, du benchmark et du moodboard, **pas des prototypes déjà faits**. Les valeurs restent des emplacements vides tant qu'aucune piste n'est retenue.
- **Sections** : Overview (fil conducteur, ici « L'imprimé de la soirée », et caractéristiques clés), Colors, Typography, Layout, Elevation & Depth, Shapes, Components, Ton éditorial (trois voix, vocabulaire unique, phrases), Do's and Don'ts.
- **Skill** : `impeccable` (format `DESIGN.md`). Une fois la direction retenue, `/impeccable document` sert à figer les vraies valeurs.

### 6. Une seule piste, puis la palette et la typo

- **Pistes** : nouvelle passe des prototypes en lisant `DESIGN.md` comme un contrat, retours intégrés à `DESIGN.md`, puis réduction à **une seule piste** (« Les départs », inspirée des tableaux d'affichage).
- **Planche palettes** : cinq palettes essayées sur l'accueil mobile du prototype tel quel, en ne surchargeant que les jetons de couleur. La palette retenue va dans `DESIGN.md` (section Colors, valeurs et rôles).
- **Planche typo et effets** : même format, un sélecteur « Ce qui varie » (titres, effets d'impression, textures de fond…), quatre propositions au plus. Les choix vont dans `DESIGN.md` et dans le prototype.
- **Ensuite** : les planches sont figées (`palettes/`, `typo-effets/`).

### 7. Navigation et zoning

- **But** : « redescendre » au niveau structure et valider la navigation et le contenu de chaque page, sans aucun style.
- **Règles** : **blocs gris seulement**. La valeur du gris dit l'importance, la forme dit l'encombrement. Mobile d'abord (hauteurs en pixels réels de téléphone), puis ordinateur (1440 × 900, grille de 12 colonnes) **avec les mêmes numéros de zones**, téléphone et ordinateur côte à côte, légende commune.
- **Livrable** : planche `zoning/index.html` (les zones sont décrites dans un objet du script, faciles à retoucher), reportée dans `DESIGN.md` (« Pages et zoning »), `PRODUCT.md` et l'architecture technique.

### 8. Wireframes

- **But** : dire **quoi** il y a dans chaque zone et **comment** ça marche.
- **Règles** : noir et blanc, pas de couleur ni de police de titre. Vrais textes (titres, libellés, messages d'erreur), tailles, états (repos, survol, activé, passé…). Les faits encore inconnus s'écrivent entre [crochets].
- **Forme** : un onglet par page, plus un onglet « États » et un onglet « Mots et tailles ». Écran de 390 px à l'échelle 1, numéros du zoning en marge, notes par zone (Comment ça marche / Tailles / États). Un sélecteur Téléphone / Ordinateur, un mode « Écran qui défile » pour montrer les éléments collés (en-tête, barre de réservation).
- **Point fort** : la personne a fixé ici la liste des composants (trois seulement) et leurs noms ; seules leurs variantes d'état et d'appareil changent.

### 9. Cadrage technique (en parallèle)

- **Skills** : plugin `agent-skills` (dépôt GitHub `addyosmani/agent-skills`) : `spec-driven-development` (`/spec`), `planning-and-task-breakdown`, `documentation-and-adrs`.
- **Livrables** : `architecture-technique.md` (la carte des briques, leurs dépendances, l'ordre de construction), une spec par brique (`specs/<identifiant>.md`), des ADR (`docs/adr/`) pour les choix structurants (ici Astro, un rendu à la demande avec cache, des contenus gérés dans l'outil interne).
- **Règle** : les conventions du projet passent avant les gabarits des skills (langue, nommage des fichiers, emplacement des specs).

### 10. Design system

- **But** : une source de vérité des valeurs et des composants, **utilisable directement au développement** et consultable dans un navigateur.
- **Règle** : **des composants seuls, pas de pages assemblées.** Les maquettes viennent après.
- **Structure** :
  - `styles/tokens.css` : le **seul** fichier où s'écrit une valeur (couleurs de la palette et rôles, clair et sombre, polices, tailles, espaces, formes, matière, mouvement) ;
  - `styles/base.css` ; `styles/composants/*.css`, un fichier par composant, qui ne lit que des jetons de rôle ;
  - `js/composants.js` : une fonction par composant (ses props, son HTML), qui deviendra un composant du framework ; `js/formats.js` (dates, heures, tarifs) ; `js/icones.js` ;
  - `outils/verifier-jetons.mjs` : vérifie qu'aucune couleur, police ni taille n'est écrite hors des jetons ;
  - `index.html` : le catalogue, chaque composant dans tous ses états, téléphone et ordinateur, clair et sombre, avec un statut (retenu, proposé, ajouté par le design system).
- **Choix techniques** : `light-dark()` dans chaque rôle de couleur (aucun `@media (prefers-color-scheme)` dans un composant), composants en `@container`, états par attributs (`data-etat`, `aria-*`), `@layer reset, tokens, base, composants, utilitaires`.
- **Le mode sombre** a été conçu à cette étape, à partir de la palette claire.
- **Ensuite** : les wireframes et le zoning sont réalignés sur le design system validé.

### 11. Contenus éditoriaux

- Tous les textes écrits à la main, page par page, avec leur statut de relecture, dans un document partagé avec l'équipe communication (Claude Docs). Pendant la relecture, ce document fait foi ; il est réexporté en Markdown dans le dépôt (`contenus-editoriaux.md`) après chaque série de corrections.

### 12. Prototype assemblé

- Les pages des wireframes, assemblées avec le design system **importé tel quel** (rien n'est recopié), avec des données d'exemple (`donnees.js`) et une fonction par page (`pages.js`). Le `style.css` du prototype ne contient que de la mise en page.
- **Règle** : un manque trouvé en assemblant est ajouté au design system, pas dans le prototype. Chaque décision prise ici est reportée dans les wireframes, le zoning, `DESIGN.md` et l'architecture.
- Il se sert en local (`python3 -m http.server`). Il n'est pas publié en artifact parce qu'il contient des photos privées (gitignorées).

## Les skills et outils

| Outil | Rôle dans la méthode |
|---|---|
| Skill `impeccable` | `PRODUCT.md` et `DESIGN.md` à son format, contrats de direction des pistes, relecture des rendus, `/impeccable document` pour figer le design system |
| Plugin `agent-skills` (Addy Osmani) | Specs, découpage en briques, ADR pour la partie technique |
| Artifacts claude.ai | Publier chaque planche (consultable sur téléphone, partageable) ; base de données partagée pour le tri du moodboard |
| Claude Docs | Document des contenus éditoriaux relu par l'équipe communication |
| MCP du wiki | Faits métier tirés de la source qui fait foi |
| Mémoire de Claude Code et `CLAUDE.md` | Garder le fil d'une conversation à l'autre : décisions, liens des planches, goûts relevés, ce qui a été écarté |

## L'arborescence obtenue

```
site/
├── CLAUDE.md                  # carte du dossier, liens des planches
├── PRODUCT.md                 # le produit, aucune décision visuelle
├── DESIGN.md                  # caractère, palette, typo, layout, zoning, composants, ton
├── contenus-editoriaux.md     # tous les textes, statut de relecture
├── architecture-technique.md  # briques, dépendances, ordre de construction
├── specs/                     # une spec par brique
├── docs/adr/                  # décisions techniques
├── benchmark/  moodboard/  palettes/  typo-effets/   # instantanés figés
├── zoning/index.html          # blocs gris, téléphone + ordinateur
├── wireframes/index.html      # noir et blanc, textes, tailles, états
├── design-system/             # tokens.css, composants, catalogue
└── prototype/                 # pistes explorées ; la piste retenue est assemblée avec le DS
```

## Pour démarrer avec la personne

1. Demande-lui son projet, ses publics, la source qui fait foi pour les faits, et si elle suit elle-même une méthode (formation, livre). Cale les étapes sur la sienne.
2. Propose de commencer par `PRODUCT.md`, sans aucune image.
3. À chaque étape, publie une planche, attends ses retours, reporte-les dans les documents de référence, puis fige la planche avant de passer à la suivante.
4. Relève ses goûts et ses refus dans un document ou dans ta mémoire, pour ne pas reproposer ce qu'elle a écarté.

## Les erreurs à éviter

- Prototyper avant d'avoir posé des guidelines.
- Tirer les guidelines des prototypes déjà faits plutôt que du produit et du moodboard.
- Comparer des palettes ou des polices sur des reconstitutions plutôt que sur le vrai écran.
- Montrer plus de quatre propositions à la fois.
- Assembler des pages avant d'avoir des composants unitaires validés.
- Écrire une valeur ailleurs que dans les jetons, ou corriger le prototype au lieu du design system.
- Laisser une décision dans une conversation sans la reporter dans `PRODUCT.md` ou `DESIGN.md`.
