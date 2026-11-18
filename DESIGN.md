# DESIGN.md — Veggie Planner

> Les règles visuelles et éditoriales de Veggie Planner. **Elles ne sont pas encore rédigées.** Elles viendront à l'étape 5 de la méthode (`methode-design-site-lila.md`), à partir de `PRODUCT.md`, du benchmark et du moodboard.

Pour l'instant, ce document contient le **point de départ** (ce que l'ancien PRD et l'application actuelle disent du design) et **ce que le moodboard a relevé**. Ce sont des constats, pas des décisions. La refonte (issue #3) ne les reprend pas d'office : elle s'en sert pour relever ce qui plaît et ce qui est à écarter.

---

## Point de départ (avant la refonte)

### Ce que disait l'ancien PRD (`food-planner-prd.md`, janvier à mars 2026, dans l'historique git)

- **Palette** : tons naturels et terreux (sage, cream, sand, terracotta, bark), « pour la cohérence avec des valeurs écologiques » (recommandation d'une conversation avec Claude, janvier 2026).
- **Typographie** : DM Sans pour le texte, Fraunces pour les titres.
- **Style** : design minimaliste, interface sobre.
- **Écrans** : desktop-first, au moins 1 280 px de large recommandés pour l'usage côte à côte, puis adaptation progressive à la tablette.
- **Jetons** : couleurs, espacements, rayons, ombres.
- **Composants réutilisables** : Button, Card, Panel.
- **Détails d'interface** : une coche verte sur une recette sélectionnée, « Ma liste » dans un panneau à droite, une icône × pour retirer un plat, une icône ❤️ pour les favoris.
- **Accessibilité** : 14 px minimum pour le texte courant ; attention au contraste du texte sur des tons terreux.

### Ce que fait l'application (constaté en novembre 2026)

- **Origine** : l'interface vient de la maquette de janvier 2026 (`maquette-app-courses.jsx`), dont la palette était « à affiner avec codes hexa définitifs ».
- **Jetons** (`src/tokens.js`) : sage `#8B9A7D`, sage foncé `#6B7A5D`, sage clair `#E8EDE5`, cream `#FAF8F5`, sand `#E8E2D9`, terracotta `#C4A484`, bark `#5C4D3C`, bark clair `#8B7355`, une échelle de gris chauds, des espacements de 4 à 32 px, des rayons et des ombres.
- **Police** : Inter, avec repli sur la police système. DM Sans et Fraunces, prévues par l'ancien PRD, ne sont utilisées nulle part.
- **Navigation** : un en-tête à cinq entrées (Planning, Recettes, Courses, Enseignes, Historique).
- **Composants** : Header, Card, Button, Panel, et un toast de confirmation.
- **Écrans** : pensés pour l'ordinateur. Aucune adaptation au téléphone (issue #4).

### Déjà dépassé

- **Desktop-first** : depuis novembre 2026, l'ordinateur et le téléphone comptent autant l'un que l'autre (voir `PRODUCT.md`, section Operating Context).

### Identité

- L'application est publiée sous l'organisation **Fait maison**. Le logo viendra plus tard (issue #6) : l'identité sera retravaillée en parallèle et dépendra du design fait ici.

---

## Ce que dit le moodboard (novembre 2026)

Planche : https://claude.ai/artifact/At55zEfqrpsK2ZUT76Jiaf, instantané figé dans `moodboard/index.html`. Relevé « Ce qui revient » final : 14 références gardées, 8 écartées, collecte close le 18 novembre 2026. Ce sont des constats qui servent de point de départ aux guidelines de l'étape 5.

### Principes posés pendant le tri

- **Ne pas ressembler aux applications de planification de repas** : elles se ressemblent toutes. Les références viennent d'autres types d'applications (notes, émotions, tâches) et d'objets du quotidien (papeterie, menus, fiches).
- **Aucune photo à gérer**, ni par recette ni par ingrédient : l'intérêt visuel vient de la couleur, de la typographie et des formes (voir `PRODUCT.md`, Hors périmètre).
- **Une vue recette très simple** : un nom et ses ingrédients. Ce n'est pas une application de recettes.
- **Aucun jour** : la semaine est une réserve où l'on pioche, pas un calendrier (principe produit n° 6). Pas de bandeau de semaine, pas de séquence entre les plats.

### Ce qui revient

- **Le papier qu'on écrit** (5 références) : post-it, liste lignée surlignée, classeur à onglets, fiches tapées à la machine, fiche d'emprunt tamponnée. On surligne, on barre, on tamponne ; le papier reste organisé (lignes, onglets, cases).
- **La couleur floue et granuleuse** (5) : des taches aux bords flous, du grain, des dégradés chauds (rouge, orange, jaune) relevés de bleu et de vert.
- **Une pastille par recette** (4) : une petite icône de couleur générée à partir du nom de la recette (le menu « Table », Boring Avatars), à la place d'une photo.
- **Rond, pas en grille** (4) : des mots dans des bulles, des blocs très arrondis, un menu qui fait le tour de la page.
- **Le menu imprimé** (3) : des titres à empattements, de l'italique, de petites capitales espacées pour les détails, des filets entre les lignes.

### Ce qui tire dans deux sens

- **Le papier ou la couleur floue** : autant de références de chaque côté, et aucune ne les réunit encore.
- **Deux écritures** : les empattements et l'italique du menu, ou la main et la machine à écrire.
- **Rangé ou en vrac** : le classeur et la pile de fiches rangent tout, le nuage de bulles pose les choses librement. Ce pourraient être deux vues : la bibliothèque qu'on range, la réserve de la semaine où l'on pioche.

### Ce qui manque encore

- Une recette ouverte, très simple.
- La façon de montrer les plats déjà cuisinés, et la trace des semaines où une recette a été cuisinée (décidée côté produit le 18 novembre 2026).
- La liste de courses en magasin : deux colonnes (ingrédients, produits récurrents), cochée d'une main.
- Le ton des textes en français, et le mouvement.

---

## À rédiger à l'étape 5

Sans aucune couleur, police ni mesure exacte tant qu'aucune piste n'est retenue :

- **Overview** : fil conducteur et caractéristiques clés
- **Colors** : rôles des couleurs (les valeurs viendront à l'étape 6)
- **Typography**
- **Layout**
- **Elevation & Depth**
- **Shapes**
- **Components**
- **Ton éditorial**
- **Do's and Don'ts**

Puis, aux étapes suivantes : **Pages et zoning** (étape 7).

## Essayé puis écarté

Au tri du moodboard (17 novembre 2026) :

- **Ranger les plats par jour ou en séquence** (Structured, un journal d'humeur, un chemin qui relie des étapes) : la semaine n'a pas de jours.
- **Les aplats de couleur nets** (deux nuanciers, des cartes à pastilles, les bandes en dégradé de Clear) : écartés au second tri, alors que la couleur floue et granuleuse est gardée. Raison déduite du tri, à confirmer.
- **Les fonds noirs** (Clear, un tableau à lettres de café) : écartés. How We Feel est gardé malgré son fond noir, pour ses bulles. Raison déduite du tri, à confirmer.
