# ADR 0005 : la synchronisation par SSE, des gestes à l'état voulu

- **Statut** : acceptée
- **Date** : 22 novembre 2026
- **Briques** : `synchro`, `etat-client`, `regles`

## Contexte

Tout est commun dans un foyer et identique sur tous ses appareils, « idéalement en direct » (`PRODUCT.md`) : en magasin, ce que l'un·e raye, l'autre le voit. Les gestes partent déjà par des requêtes POST (ADR 0003) et le serveur tourne en une seule réplique (ADR 0001). Seul point ouvert aux wireframes : deux personnes qui modifient la même recette en même temps.

## Décision

- **Transport** : chaque appareil ouvre un flux SSE (`EventSource`, `GET /api/flux`) sur son foyer. Après chaque geste, le serveur diffuse à tous les appareils du foyer le geste, son contexte et le nouveau numéro de version ; chaque appareil applique la même règle (ADR 0003). La reconnexion est automatique et l'en-tête `Last-Event-ID` rejoue les gestes manqués depuis le journal `geste`. Au retour au premier plan, l'appareil rouvre le flux au besoin ; si une version manque, il recharge tout l'état.
- **Gestes concurrents** : le serveur applique les gestes l'un après l'autre. Les gestes portent l'état voulu (« prendre », « reprendre », jamais « basculer ») : deux téléphones qui rayent le même article ne l'annulent pas, deux ajouts du même article se dédoublonnent.
- **Recette modifiée à deux** : le dernier enregistrement gagne. Une saisie ouverte n'est jamais écrasée par ce qui arrive d'un autre appareil ; si la recette change ou disparaît pendant la saisie, la fiche vierge l'annonce (« Modifiée sur un autre appareil. », « Supprimée sur un autre appareil. »). « Enregistrer » garde la version saisie et recrée une recette supprimée.

## Conséquences

- Aucune bibliothèque : `EventSource` est natif, et le serveur écrit le flux lui-même.
- L'ingress ne doit pas mettre `/api/flux` en mémoire tampon, et son délai de lecture doit dépasser l'intervalle des battements (25 s).
- Le journal `geste` sert à la fois au rattrapage, à l'idempotence (un geste renvoyé n'est pas appliqué deux fois) et aux mesures prévues dans `PRODUCT.md`.
- La modification d'une autre personne peut être perdue sans qu'elle le sache, si elle enregistre la première : c'est accepté, le cas est rare dans un foyer.
- Une diffusion en mémoire ne tient qu'avec une seule réplique. Plusieurs répliques demanderaient un relais, `LISTEN/NOTIFY` de PostgreSQL (ce n'est pas prévu).

## Options écartées

- **WebSocket** : la connexion dans les deux sens ne sert à rien ici, et il faudrait une bibliothèque et une reconnexion à écrire.
- **Interrogation régulière** (toutes les 5 s) : jusqu'à 5 s de retard et beaucoup de requêtes.
- **Rechargement au retour sur la page** : pas en direct ; en magasin à deux, on ne verrait pas ce que l'autre raye.
- **Pour la recette** : l'écrasement en silence ; le choix entre deux versions (un écran de plus pour un cas rare) ; l'indicateur « Sam modifie cette recette », prévu en phase 4.
