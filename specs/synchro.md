# Spec : `synchro`, le flux SSE entre appareils

> Brique de la carte (`architecture.md`). Dépend de : `api`. Utilisée par : `etat-client`. Décision : ADR 0005.

## Objectif

Qu'un geste fait sur un appareil apparaisse en direct sur tous les autres appareils du foyer, sans rechargement, et qu'un appareil revenu de veille rattrape ce qu'il a manqué.

## Le flux

`GET /api/flux` (identité requise) ouvre un flux `text/event-stream` sur le foyer de la personne. En-têtes : `Cache-Control: no-cache`, `Connection: keep-alive`, `X-Accel-Buffering: no`. Écrit à la main sur `reply.raw` (pas de bibliothèque).

| Événement | `id:` | `data:` | Quand |
|---|---|---|---|
| `bonjour` | version | `{ version }` | à l'ouverture, après le rattrapage |
| `geste` | version | `{ version, id, nom, params, contexte: { jour, personne } }` | après chaque geste appliqué, à tous les appareils du foyer, celui qui l'a fait compris |
| `recharger` | — | `{ version }` | quand le rattrapage est impossible |
| (commentaire) `: ping` | — | — | toutes les 25 s, pour garder la connexion |

Au plus 10 flux ouverts par personne (onglets et appareils confondus) : au-delà, `429 { erreur: "trop-de-flux" }` (audit de sécurité). L'ouverture ne lit que la version du foyer, pas son état.

## Rattrapage

À la première ouverture, le client passe `?depuis=<version>` (la version de l'état qu'il vient de lire) : rien ne se perd entre `GET /api/etat` et l'ouverture du flux. À la reconnexion, `EventSource` renvoie de lui-même l'en-tête `Last-Event-ID`, qui passe avant `?depuis=`. Le serveur rejoue alors les gestes du journal dont la version suit (`donnees.gestesDepuis`), puis envoie `bonjour`. Si le journal ne permet pas de combler l'écart, ou si `Last-Event-ID` est plus grand que la version du foyer, il envoie `recharger` : le client relit `GET /api/etat`.

## Diffusion

Un registre en mémoire : foyer → ensemble des connexions ouvertes. Une connexion entre au registre dès l'ouverture ; les gestes qui arrivent pendant le rattrapage attendent, puis passent dans l'ordre, sans doublon. Après chaque geste `ok` (`specs/api.md`), l'événement est écrit sur chaque connexion du foyer. Une connexion fermée (`close` sur la requête) quitte le registre. Une seule réplique : le registre en mémoire suffit (ADR 0005). Plusieurs répliques passeraient par `LISTEN/NOTIFY` de PostgreSQL ; ce n'est pas prévu.

## Côté client (rappel, détaillé dans `specs/etat-client.md`)

Un seul `EventSource` par onglet. Au retour au premier plan (`visibilitychange`), si le flux est fermé, il est rouvert ; un événement dont la version ne suit pas celle du client déclenche un rechargement de l'état.

## Fichiers

```
serveur/synchro/
  flux.js          route /api/flux, registre, battements
  synchro.test.js
```

## Tests

Avec une écoute réelle sur un port libre (le flux ne passe pas par `inject`) : deux connexions du même foyer reçoivent un geste fait par l'une ; une connexion d'un autre foyer ne reçoit rien ; reconnexion avec `Last-Event-ID` : les gestes manqués arrivent dans l'ordre, puis `bonjour` ; écart impossible : `recharger` ; une connexion fermée quitte le registre (pas de fuite).

## Limites

- **Toujours** : n'écrire sur un flux que des événements de son foyer ; garder l'ordre des versions.
- **Demander d'abord** : envoyer autre chose que des gestes (présence, saisie en cours : c'est la phase 4).
- **Jamais** : faire passer des gestes par le flux dans l'autre sens (ils passent par POST).

## Critères de réussite

- Sur deux téléphones du même foyer, un article rayé sur l'un l'est sur l'autre en moins d'une seconde.
- Un téléphone sorti de veille montre l'état à jour sans que la personne recharge la page.
- Le flux tient derrière l'ingress du NAS plus de 10 minutes sans coupure (battements).

## Questions ouvertes

Aucune : l'ingress du NAS est Traefik, qui transmet le flux au fil de l'eau ; les réglages à respecter sont dans `specs/deploiement.md`.
