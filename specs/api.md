# Spec : `api`, le serveur Fastify

> Brique de la carte (`architecture.md`). Dépend de : `regles`, `donnees`, `identite`. Utilisée par : `synchro`, `etat-client`, `deploiement`. Décisions : ADR 0001, 0003, 0006, 0008.

## Objectif

Un seul serveur Node qui rend l'état du foyer, reçoit les gestes (une route par geste), les applique avec les règles partagées et sert les fichiers du build, avec le repli sur `index.html` pour les adresses de page.

## Routes

| Méthode et adresse | Réponse |
|---|---|
| `GET /api/sante` | `200 { ok: true }`, sans identité ni base (sonde de vivacité) |
| `GET /api/pret` | `200 { ok: true }` si la base répond (`donnees.estPrete`), sinon `503 { erreur: "base" }` ; sans identité (sonde de disponibilité) |
| `GET /api/moi` | voir `specs/identite.md` |
| `GET /api/etat` | `200 { version, jour, etat }` : l'état du foyer (forme de `specs/regles.md`) et le jour du serveur (heure de Paris) |
| `POST /api/gestes/:nom` | corps `{ id, ...params }` → `200 { version, resultat, contexte }` (le contexte du serveur : jour, personne) |
| `GET /api/flux` | flux SSE, voir `specs/synchro.md` |
| `GET /*` (hors `/api`) | un fichier du build s'il existe, sinon `index.html` |

### Un geste

1. `:nom` doit être un geste de `regles` (sinon `404 { erreur: "geste-inconnu" }`) ; le corps est validé par le schéma JSON du geste (sinon `400 { erreur: "invalide" }`) ; `id` est un UUID.
2. Contexte : `{ jour: jour de Paris, personne: request.personne.identifiant }`.
3. `donnees.appliquerGeste(request.foyer, geste, contexte)` dans une transaction.
4. Résultat `ok` : `200 { version, resultat }`, puis diffusion à tous les appareils du foyer (`synchro`). Résultat `introuvable` : `404 { erreur: "introuvable", version }`, sans nouvelle version. Un geste dont l'`id` est déjà au journal rend la réponse d'origine sans rien rejouer (renvoi après une coupure).

Les erreurs ont toutes la forme `{ erreur: "code" }`, sans pile ni message interne. Une erreur imprévue (base injoignable comprise) rend `500 { erreur: "interne" }` et se journalise avec l'identifiant du geste.

### Fichiers du build

`@fastify/static` sur `dist/` : fichiers hachés (`/assets/*`) en `Cache-Control: public, max-age=31536000, immutable`, `index.html` en `no-cache`. Compression (`@fastify/compress`). Une adresse inconnue sous `/api` rend `404` en JSON, jamais `index.html`.

### En-têtes de sécurité

`Content-Security-Policy` stricte (`default-src 'self'`, `connect-src 'self'` ; la police est servie par l'application, voir `specs/composants.md`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: same-origin`, `X-Frame-Options: DENY`. Les gestes n'acceptent que `application/json` (une requête d'un autre site ne peut pas en envoyer sans CORS, et CORS n'est pas ouvert).

## Configuration

| Variable | Rôle | Défaut |
|---|---|---|
| `PORT` | port d'écoute | `8080` (`3000` en développement) |
| `CAMBUSE_BASE` | adresse PostgreSQL (`postgres://…`) | en production, la clé `uri` du secret créé par CNPG ; hors production, `postgres://cambuse:cambuse@localhost:5432/cambuse` (`compose.yaml`) |
| `CAMBUSE_FOYERS`, `CAMBUSE_DECONNEXION_URL`, `CAMBUSE_DEV_USER` | voir `specs/identite.md` | |
| `CAMBUSE_DIST` | fichiers du build | `./dist` |

## Fichiers

```
serveur/
  index.js          démarrage : config, base, identité, routes, écoute
  app.js            construireApp(options) → instance Fastify (testable sans écoute)
  gestes.js         une route par geste, schémas tirés de regles
  statique.js       fichiers du build, repli index.html
  api.test.js
```

## Tests

Avec `app.inject()` et un schéma PostgreSQL jetable (`serveur/donnees/base-test.js`) : `GET /api/etat` d'un foyer semé ; chaque geste de bout en bout (statut, version incrémentée, état relu) ; geste inconnu, corps invalide, ligne introuvable ; un même `id` envoyé deux fois ; isolation : une personne d'un foyer ne lit ni ne modifie jamais l'autre foyer (même avec l'identifiant d'une recette de l'autre foyer) ; `GET /recettes/12` rend `index.html`, `GET /api/rien` rend 404 ; `GET /api/pret` rend 503 quand la base est fermée.

## Limites

- **Toujours** : prendre le foyer dans `request.foyer` ; valider chaque corps de geste ; une réponse JSON courte.
- **Demander d'abord** : une route qui ne soit pas un geste ou une lecture de l'état ; une dépendance Fastify de plus.
- **Jamais** : ouvrir CORS, renvoyer une pile d'erreur, écrire en base hors de `donnees.appliquerGeste`.

## Critères de réussite

- Chaque geste de `regles` a sa route, validée et testée ; l'état relu après un geste égale l'état calculé.
- `GET /api/etat` répond en moins de 50 ms sur le NAS pour le foyer d'origine ; un geste en moins de 100 ms côté serveur.
- Aucune requête ne peut atteindre les données d'un autre foyer.

## Questions ouvertes

Aucune.
