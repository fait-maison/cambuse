# ADR 0003 : des règles partagées, le serveur fait foi

- **Statut** : acceptée
- **Date** : 22 novembre 2026
- **Briques** : `regles`, `api`, `etat-client`

## Contexte

Les règles du menu et de la liste (origines des articles, garde-manger, basiques, rattachements aux enseignes, journal des plats cuisinés) sont écrites en fonctions dans `prototype/assemble/etat.js`. Une interaction doit répondre en moins de 500 ms (`PRODUCT.md`), y compris en magasin sur le réseau mobile, et plusieurs appareils écrivent en même temps.

## Décision

`etat.js` devient un module commun, `regles/`, en fonctions pures et testées, importé par le client et par le serveur. Le client envoie des **gestes**, une route par geste (`POST /api/gestes/:nom`). Le serveur charge l'état du foyer, applique la règle, écrit la différence dans une transaction et diffuse le geste. Le client applique la même règle tout de suite sur son état local, sans attendre, puis se cale sur ce que le serveur confirme.

Pour que client et serveur obtiennent le même résultat, une règle ne tire rien au hasard ni de l'horloge : l'identifiant du geste (choisi par le client) donne les identifiants des lignes créées, et le contexte (jour, personne) est fourni avec le geste.

## Conséquences

- L'affichage ne dépend pas du réseau ; un geste refusé par le serveur est annulé à l'écran, avec le message d'échec.
- Les règles n'existent qu'une fois, testées une fois, pour les deux côtés.
- `etat.js` change un peu : plus d'identifiants tirés de `Date.now()`, « basculer » laisse place à « prendre » et « reprendre » (ADR 0005), le nom du foyer disparaît, chaque plat cuisiné porte un identifiant et sa personne.
- Le prototype assemblé reste figé : `regles/` est une copie qui évolue, pas un lien.

## Options écartées

- **Le serveur seul** : les règles n'existeraient qu'une fois, mais chaque geste attendrait le réseau. En magasin, rayer un article prendrait un temps de retard.
- **Le client seul** : le serveur ne ferait que stocker des lignes, deux appareils pourraient s'écraser, et aucune règle ne serait garantie.
