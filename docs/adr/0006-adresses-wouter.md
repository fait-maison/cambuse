# ADR 0006 : de vraies adresses, avec le routeur wouter

- **Statut** : acceptée
- **Date** : 22 novembre 2026
- **Briques** : `pages`, `api`

## Contexte

L'application actuelle n'a pas de routeur : la page affichée est un état d'`App.jsx`, aucune page n'a d'adresse. Au téléphone, le bouton retour doit fermer une fiche au lieu de quitter l'application, et une fiche doit pouvoir s'envoyer à l'autre personne du foyer. L'affichage initial doit tenir sous 2 secondes.

## Décision

De vrais chemins, avec wouter (environ 2 ko). Fastify renvoie `index.html` pour toute adresse de page (ADR 0008).

| Adresse | Écran |
|---|---|
| `/` | redirige vers `/menu` |
| `/menu`, `/menu/:recette` | Au menu ; fiche ouverte depuis Au menu |
| `/menu/historique`, `/menu/historique/:recette` | Historique ; fiche ouverte à côté |
| `/courses` | Courses |
| `/recettes`, `/recettes/:recette` | Recettes ; fiche d'une recette (l'adresse à envoyer) |
| `/recettes/nouvelle`, `/recettes/:recette/modifier` | Ajouter une recette ; modifier une recette |
| `/foyer` | Foyer |

Ouvrir une fiche ajoute une entrée à l'historique du navigateur ; le retour la ferme. Une recette supprimée ou d'un autre foyer donne « Recette introuvable ». Pas de bouton « Partager » dans la V1 : l'adresse du navigateur suffit.

## Conséquences

- Le bouton retour du téléphone et les liens envoyés marchent sans code de plus.
- Le serveur doit distinguer les adresses de page (repli sur `index.html`) des fichiers et de `/api`.
- La fiche ouverte dépend de l'adresse, pas d'un état caché : recharger la page la rouvre.

## Options écartées

- **React Router** : la référence, mais plus lourde pour le premier affichage, et ses chargeurs ne servent pas ici (les données arrivent par l'état du foyer).
- **Adresses par fragment** (`#/recettes/12`) : moins propres, sans bénéfice puisque le serveur est à nous.
- **Pas d'adresses** : le retour quitterait l'application et une fiche ne pourrait pas s'envoyer.
