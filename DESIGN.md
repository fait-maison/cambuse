# DESIGN.md — Veggie Planner

> Les règles visuelles et éditoriales de Veggie Planner. **Elles ne sont pas encore rédigées.** Elles viendront à l'étape 5 de la méthode (`methode-design-site-lila.md`), à partir de `PRODUCT.md`, du benchmark et du moodboard.

Pour l'instant, ce document ne contient que le **point de départ** : ce que l'ancien PRD et l'application actuelle disent du design. Ce sont des constats, pas des décisions. La refonte (issue #3) ne les reprend pas d'office : elle s'en sert pour relever ce qui plaît et ce qui est à écarter.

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

- **Desktop-first** : depuis novembre 2026, l'ordinateur et le téléphone comptent autant l'un que l'autre (voir `PRODUCT.md`, section 4).

### Identité

- L'application est publiée sous l'organisation **Fait maison**. Le logo viendra plus tard (issue #6) : l'identité sera retravaillée en parallèle et dépendra du design fait ici.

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

Rien pour l'instant.
