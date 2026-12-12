# Spec : `pages`, l'application React

> Brique de la carte (`architecture.md`). Dépend de : `composants`, `etat-client`. Utilisée par : `deploiement`. Décisions : ADR 0006, 0007.

## Objectif

Assembler l'application refondue : la navigation, les adresses, les quatre pages et les trois écrans qui s'en ouvrent, avec les gestes, les confirmations en place et les états communs de `DESIGN.md`. La référence de comportement est le prototype assemblé (`prototype/assemble/pages.js` pour le contenu des pages, `prototype.js` pour les gestes, le glisser-déposer, le focus et Échap, `style.css` pour la mise en page) ; la référence de contenu et de textes est `DESIGN.md` (« Pages et zoning », « Tranché au prototype assemblé », « Tranché au cadrage technique ») et les wireframes.

## Adresses (ADR 0006)

| Adresse | Écran | Zones (`DESIGN.md`) |
|---|---|---|
| `/` | redirige vers `/menu` | |
| `/menu`, `/menu/:recette` | Au menu ; fiche ouverte (plein écran au téléphone, zone 8 à l'ordinateur) | 1, 4, 5, 7, 8 |
| `/menu/historique`, `/menu/historique/:recette` | Historique, par mois ; fiche à côté | 1 à 4 |
| `/courses` | Courses, par enseigne | 1 à 6 |
| `/recettes`, `/recettes/:recette` | Recettes ; fiche à côté (ordinateur) ou plein écran (téléphone) | 1 à 7 |
| `/recettes/nouvelle`, `/recettes/:recette/modifier` | Fiche vierge : ajouter, modifier | 1 à 4 |
| `/foyer` | Foyer : basiques, garde-manger, enseignes, personnes, se déconnecter | 1 à 5 |

- Ouvrir une fiche **pousse** une entrée d'historique ; la fermer revient en arrière quand on y est arrivé depuis la page, sinon remplace par l'adresse de la page (lien reçu).
- La recherche et le tri de Recettes restent dans l'état de la page, pas dans l'adresse.
- Une recette inconnue du foyer : « Recette introuvable » et un lien vers Recettes.
- Ouvrir une autre page referme la fiche ouverte et la saisie en cours (`DESIGN.md`).
- « Aucun foyer » : une ligne et « Se déconnecter », pour la personne absente de `foyers.yaml`.

## Les pages

Une fonction de `prototype/assemble/pages.js` devient un composant de page ; ses lectures d'`etat.js` deviennent celles de `regles`, ses gestes des appels à `faire()`.

| Prototype | Page React | Gestes (`specs/regles.md`) |
|---|---|---|
| `auMenu` | `AuMenu.jsx` | `marquer-cuisinee`, `enlever-tampon`, `retirer-du-menu` |
| `historique` | `Historique.jsx` | `ajouter-au-menu`, `enlever-tampon` |
| `courses` | `Courses.jsx` | `prendre`, `reprendre`, `ajouter-article`, `ajouter-basiques`, `retirer-pris`, `choisir-enseigne` (glisser-déposer à l'ordinateur, « Choisir l'enseigne » au téléphone), garde-manger en bas |
| `recettes`, `fiche` | `Recettes.jsx`, `Fiche.jsx` | `ajouter-au-menu`, `retirer-du-menu`, `supprimer-recette` (confirmée en place), `enlever-tampon` |
| `ajouter`, `saisie` | `Saisie.jsx` | `enregistrer-recette` ; avertissement « Modifiée sur un autre appareil. » / « Supprimée sur un autre appareil. » (`useSaisieRecette`) |
| `foyer` | `Foyer.jsx` | basiques, garde-manger, enseignes (ajouter, renommer, déplacer : glisser-déposer à l'ordinateur, « Monter » et « Descendre » dans l'enseigne ouverte ; supprimer confirmée en place), produits |

Communs : `Coquille.jsx` (navigation en bas au téléphone, en haut à l'ordinateur, ambiance de l'écran), `Introuvable.jsx`, `AucunFoyer.jsx`, la confirmation brève (4 s) et le message d'échec. La mise en page de `prototype/assemble/style.css` passe dans `app/src/mise-en-page.css`, en jetons seulement.

## Accessibilité et performance

- WCAG 2.1 AA : navigation au clavier sur toutes les pages, focus visible, focus déplacé sur la phrase d'une confirmation en place, Échap la referme ; libellés accessibles de `composants.js` ; titre de document par écran (« Recettes · Veggie Planner ») et focus sur le titre après un changement d'adresse.
- Exception décidée : à l'ordinateur, la répartition par enseigne se fait au glisser-déposer seulement (`DESIGN.md`, Gestes).
- Premier affichage en moins de 2 s sur un téléphone en 4G (build Vite, code découpé par page au besoin), interactions en moins de 500 ms (`etat-client`). Mesuré avec Lighthouse sur le NAS.
- Chrome, Firefox, Safari et Edge, dernières versions stables.

## Fichiers

```
app/
  index.html
  vite.config.js         alias @ds, proxy /api vers le serveur de développement
  src/main.jsx, App.jsx  routes wouter
  src/pages/             AuMenu, Historique, Courses, Recettes, Fiche, Saisie, Foyer, Introuvable, AucunFoyer
  src/coquille/          Coquille, Ambiance d'écran, messages
  src/mise-en-page.css
  src/pages/*.test.jsx   parcours principaux (Testing Library, happy-dom)
```

## Tests

Avec Testing Library et un magasin de test (sans serveur) : les quatre parcours de `PRODUCT.md` (remplir le menu, faire les courses, ajouter une recette, cuisiner) ; chaque confirmation en place (supprimer une recette, retirer les articles pris, supprimer une enseigne), Échap compris ; une adresse de fiche ouvre la fiche, le retour la ferme ; « Recette introuvable » ; l'avertissement de saisie. Vérification à la main sur téléphone et ordinateur, en clair et en sombre, contre le prototype assemblé.

## Limites

- **Toujours** : n'utiliser que les composants de `composants` ; reprendre les textes de `DESIGN.md` et des wireframes ; tout changement passe par `faire()`.
- **Demander d'abord** : un texte, un écran ou un geste absent de `DESIGN.md` ; un écart visible avec le prototype assemblé.
- **Jamais** : écrire une valeur visuelle hors des jetons ; ajouter un texte d'aide à l'écran (`DESIGN.md`, Ton éditorial).

## Critères de réussite

- Les quatre parcours de `PRODUCT.md` se font de bout en bout, au téléphone et à l'ordinateur, contre le serveur.
- Les écrans correspondent au prototype assemblé, aux écarts notés près.
- Lighthouse : accessibilité 95 ou plus sur chaque page, premier affichage sous 2 s en 4G simulée.

## Questions ouvertes

Aucune.
