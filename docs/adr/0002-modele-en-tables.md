# ADR 0002 : un modèle de données en tables

- **Statut** : acceptée
- **Date** : 22 novembre 2026
- **Briques** : `donnees`

## Contexte

L'état d'un foyer reprend celui d'`etat.js` : recettes et ingrédients, menu, plats cuisinés datés avec la personne, articles avec leur état, leur enseigne et leurs origines, basiques, garde-manger, enseignes et ce qu'on y achète. Plusieurs appareils du même foyer modifient ces données en même temps (deux téléphones en magasin). Plus tard, une personne pourra consulter les recettes des autres foyers (`PRODUCT.md`, Phases).

## Décision

Une table PostgreSQL par entité, chaque ligne rattachée à son foyer : `foyer`, `personne`, `recette` (ingrédients en liste `jsonb` ordonnée), `menu`, `cuisine`, `enseigne`, `produit`, `article`, `origine`, `basique`, `garde`, et un journal `geste` pour la synchronisation (ADR 0005). Chaque nom d'ingrédient garde sa clé normalisée (`normaliserIngredient`, sans pluriel simple ni accents), unique par foyer là où la règle le demande. Le schéma détaillé est dans `specs/donnees.md`.

## Conséquences

- Un geste n'écrit que ses lignes ; le journal des plats cuisinés et le tri par dernière fois cuisinée se lisent en SQL.
- Les recettes d'un autre foyer restent consultables plus tard par une simple requête.
- Le serveur doit traduire entre ces tables et l'état en mémoire que lisent les règles : `chargerFoyer` et `ecrireDifference` (`specs/donnees.md`).
- Les ingrédients d'une recette restent une liste JSON : on ne les interroge jamais seuls, et leur ordre compte.

## Options écartées

- **Un document JSON par foyer** : `etat.js` s'appliquerait tel quel, mais chaque geste réécrirait tout le foyer et la consultation inter-foyers deviendrait difficile.
- **Un hybride** (recettes en tables, le reste en document) : deux façons de lire et d'écrire pour un gain faible.
- **Un journal d'événements comme seule source** : il donne un historique complet, mais il est lourd à migrer et à relire. Le journal `geste` n'est qu'un relevé, pas la source de l'état.
