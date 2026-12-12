# Spec : `composants`, le design system porté en React

> Brique de la carte (`architecture.md`). Dépend de : `design-system/` (source vivante). Utilisée par : `pages`. Décision : ADR 0007.

## Objectif

Donner à l'application les composants du design system en React, qui produisent **exactement le même HTML** que les fonctions de `design-system/js/composants.js` (mêmes classes, mêmes attributs `data-*` et `aria-*`), avec les feuilles de style importées telles quelles. Aucune valeur visuelle n'est écrite dans `app/`.

## Ce que la brique fait et ne fait pas

- Elle fait : un composant React par fonction de `composants.js`, l'import des feuilles, la police, les crochets d'action en props, le test d'équivalence.
- Elle ne fait pas : la mise en page des pages (`pages`), l'état du foyer (`etat-client`).

## Import du design system

- Alias Vite `@ds` → `design-system/`. `app/src/main.jsx` importe `@ds/styles/cambuse.css` (qui importe jetons, base et composants).
- `formats.js`, `pastille.js` et `icones.js` sont importés tels quels (fonctions pures).
- **Police** : Bricolage Grotesque est servie par l'application (paquet `@fontsource-variable/bricolage-grotesque`) au lieu de Google Fonts (que chargent le catalogue et le prototype) : pas de requête vers un tiers, une CSP plus simple, un premier affichage plus sûr. Les axes et graisses utilisés par `tokens.css` doivent y être.

## Correspondance

| `composants.js` | Composant React (`app/src/composants/`) |
|---|---|
| `bouton`, `boutonIcone`, `segment` | `Bouton`, `BoutonIcone`, `Segment` |
| `champ`, `zoneIngredients` | `Champ`, `ZoneIngredients` |
| `pastille`, `halo`, `ambiance` | `Pastille`, `Halo`, `Ambiance` |
| `tampon`, `tamponDate` | `Tampon`, `TamponDate` |
| `onglet`, `onglets` | `Onglet`, `Onglets` |
| `personne` | `Personne` |
| `ficheRangee`, `fichePosee`, `ficheOuverte`, `ficheVierge`, `ligneIngredient` | `FicheRangee`, `FichePosee`, `FicheOuverte`, `FicheVierge`, `LigneIngredient` |
| `feuille` | `Feuille` |
| `ligneArticle`, `ligneEntree`, `ligneAjout`, `choixEnseigne` | `LigneArticle`, `LigneEntree`, `LigneAjout`, `ChoixEnseigne` |
| `navigation`, `indexAZ` | `Navigation` (liens wouter), `IndexAZ` |
| `message`, `confirmation`, `vide`, `squelette` | `Message`, `Confirmation`, `Vide`, `Squelette` |
| `icone` | `Icone` |

Règles du portage :

- Les props gardent les noms des paramètres de la fonction (`recette`, `aujourdhui`, `statut`…).
- `cle` reste `data-cle` sur la racine ; chaque bouton garde son `data-action`, et reçoit un rappel : `onOuvrir`, `onAjouterAuMenu`, `onRetirerDuMenu`, `onCuisinee`, `onEnleverTampon`, `onPrendre`, `onChoisirEnseigne`, `onModifier`, `onSupprimer`, etc. (un rappel par valeur de `data-action` rencontrée dans `composants.js`).
- `idUnique` devient `useId` ; l'identifiant stable de la fiche vierge reste stable.
- Les filtres SVG d'encre (`MATIERE`) restent dans le JSX, avec des identifiants tirés de `useId`.
- `data-apercu` n'est pas porté : réservé au catalogue.
- Ajouts du portage, sans effet sur le HTML : `Navigation` reçoit `adresse(cle)` et `Lien` (le `Link` de wouter) ; `Onglets` se parcourt aux flèches ; les champs sont contrôlés (`valeur`, `onChange`) ; `FicheVierge` prend le texte saisi (`texte`) et un `avertissement` (ajouté d'abord à `ficheVierge`, voir `DESIGN.md`).
- Un manque découvert en portant (un état, une variante) s'ajoute d'abord à `design-system/` (fonction, feuille, catalogue non republié) et se note dans `DESIGN.md`, puis se porte.

## Test d'équivalence

Pour chaque composant, sur les exemples de `design-system/catalogue/exemples.js` et ceux du catalogue (`catalogue.js`) : `renderToStaticMarkup(<Composant {...props} />)` et la chaîne de la fonction sont analysés dans un DOM (happy-dom), les nœuds de texte vides retirés, les identifiants générés remplacés par des marqueurs, puis comparés avec `isEqualNode` (l'ordre des attributs n'y compte pas). Un écart fait échouer le test en affichant les deux HTML.

## Fichiers

```
app/src/composants/
  Bouton.jsx, Champ.jsx, Fiche.jsx, Feuille.jsx, Ligne.jsx, Navigation.jsx,
  Pastille.jsx, Tampon.jsx, Onglet.jsx, Personne.jsx, Etats.jsx (Message, Confirmation, Vide, Squelette),
  Ambiance.jsx, Icone.jsx, index.js
  equivalence.test.jsx
```

## Commandes

`npm test -- composants` ; `npm run jetons` (`node design-system/outils/verifier-jetons.mjs`), qui doit rester vert ; la même vérification des couleurs et tailles littérales s'étend à `app/src/` (règles « Partout » du script, sans les longueurs de mise en page).

## Limites

- **Toujours** : produire le HTML de la fonction ; garder les libellés accessibles de `composants.js`.
- **Demander d'abord** : un composant qui n'existe pas dans le design system ; un changement de HTML d'un composant (il se fait dans `design-system/` d'abord).
- **Jamais** : écrire une couleur, une taille, une police ou une durée dans `app/` ; copier une feuille du design system dans `app/`.

## Critères de réussite

- Chaque fonction de `composants.js` a son composant, et le test d'équivalence passe pour tous les exemples.
- `npm run jetons` passe sur `design-system/` et sur `app/src/`.
- Aucune requête vers un domaine tiers au chargement de l'application.

## Questions ouvertes

Aucune.
