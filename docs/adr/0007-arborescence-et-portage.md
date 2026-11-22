# ADR 0007 : une nouvelle arborescence en un seul package, le design system porté tel quel

- **Statut** : acceptée
- **Date** : 22 novembre 2026
- **Briques** : `composants`, `pages`, `regles`, `deploiement`

## Contexte

Le design system (`design-system/`) est la source vivante : `styles/tokens.css` est le seul fichier de valeurs, chaque composant a sa feuille, et `js/composants.js` écrit le HTML de chaque composant en une fonction, avec des crochets `data-cle` et `data-action` (`architecture.md`, point 5). L'application actuelle (`src/`) est en styles en ligne et en `localStorage`, à remplacer entièrement. Une seule personne développe.

## Décision

- **Arborescence** : un seul `package.json`, en JavaScript. `app/` (client React et Vite), `serveur/` (Fastify, PostgreSQL, migrations), `regles/` (partagé, ADR 0003), `design-system/` inchangé, importé par l'alias Vite `@ds`. L'ancien `src/` reste jusqu'à la bascule, puis il est retiré (il reste dans l'historique git).
- **Portage** : les feuilles de `design-system/styles/` sont importées telles quelles, comme `formats.js`, `pastille.js` et `icones.js`. Chaque fonction de `composants.js` devient un composant React qui produit le même HTML (mêmes classes, mêmes attributs d'état) ; `data-cle` et `data-action` restent dans le HTML, et les actions deviennent des props de rappel (`onOuvrir`, `onAjouterAuMenu`…). `data-apercu` reste réservé au catalogue.
- **Tests** : Vitest. Les règles (scénarios d'`etat.js`, cas limites de `PRODUCT.md`), les routes (sur une base PostgreSQL jetable), et un test d'équivalence entre chaque composant React et sa fonction de `composants.js`.
- **CI** : `verifier-jetons`, les tests, puis le build, avant toute image.

## Conséquences

- Un manque trouvé en portant s'ajoute à `design-system/` (et se note dans `DESIGN.md`), jamais dans `app/` : le test d'équivalence le rappelle.
- Une seule installation et une seule commande de test. Les dépendances du serveur et du client se côtoient dans `package.json`.
- L'application actuelle continue de tourner pendant la refonte ; la bascule est une tâche à part.

## Options écartées

- **La refonte en place dans `src/`** : l'ancien et le nouveau code se mêleraient, et l'application resterait à moitié refaite entre deux tâches.
- **Des espaces de travail npm** (un paquet par dossier) : des frontières plus nettes, mais plus de configuration pour une seule personne.
