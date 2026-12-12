# Spec : `identite`, la personne et son foyer

> Brique de la carte (`architecture.md`). Dépend de : `donnees`. Utilisée par : `api`, `synchro`. Décision : ADR 0004.

## Objectif

Savoir, pour chaque requête, quelle personne la fait et à quel foyer elle appartient, d'après l'en-tête `Remote-User` posé par Authelia et le fichier `foyers.yaml`. Fournir à l'interface la liste des personnes du foyer et l'adresse de déconnexion.

## Ce que la brique fait et ne fait pas

- Elle fait : lire et valider `foyers.yaml`, l'accorder avec les tables `foyer` et `personne` au démarrage, identifier chaque requête `/api`, simuler l'en-tête en développement.
- Elle ne fait pas : authentifier (c'est Authelia), créer des comptes, offrir un écran de gestion des foyers.

## `foyers.yaml`

```yaml
foyers:
  - id: wazemmes            # minuscules, chiffres et tirets ; ne change plus
    depart: origine         # facultatif : sème les données de départ s'il est vide
    personnes:
      - identifiant: alex   # le Remote-User d'Authelia
        prenom: Alex        # affiché dans Foyer ; l'avatar en tache en est tiré
      - identifiant: sam
        prenom: Sam
```

L'annuaire (personne → foyer, personnes de chaque foyer dans l'ordre du fichier) est tenu en mémoire depuis le fichier ; la base en garde le miroir (tables `foyer` et `personne`). Chemin : `CAMBUSE_FOYERS` (par défaut `/config/foyers.yaml` ; `foyers.dev.yaml` à la racine en développement). Bibliothèque : `yaml`.

## Au démarrage

1. Lire et valider le fichier : identifiants de foyer uniques et bien formés, au moins une personne par foyer, prénom non vide, **une personne dans un seul foyer**. Un fichier invalide arrête le démarrage avec un message qui dit la ligne fautive.
2. Créer les foyers absents (vides) ; semer le foyer `depart: origine` s'il est vide (`donnees`).
3. Ajouter ou mettre à jour les personnes (prénom, foyer, `actif = 1`) ; passer à `actif = 0` celles qui ne sont plus dans le fichier.

Un foyer retiré du fichier n'est pas effacé : ses données restent, personne n'y accède plus.

## Pour chaque requête `/api`

Un crochet Fastify `onRequest` :

| Situation | Réponse |
|---|---|
| Pas d'en-tête `Remote-User` (et pas de `CAMBUSE_DEV_USER` hors production) | `401 { erreur: "non-authentifie" }` |
| Personne inconnue ou inactive | `403 { erreur: "aucun-foyer", deconnexion }` ; l'interface affiche « Aucun foyer » et « Se déconnecter » |
| Personne active | `request.personne = { identifiant, prenom }`, `request.foyer = id` |

`/api/sante` et `/api/pret` ne sont pas soumis au crochet (sondes Kubernetes). Le crochet décide d'après la route reconnue (`request.routeOptions.url`), pas d'après l'adresse brute, que le routeur décode (« /%61pi/etat » mène à `/api/etat`) ; un second verrou (`preHandler`) refuse toute route `/api` protégée sans personne ni foyer établis (audit de sécurité, 12 décembre 2026).

## Route

`GET /api/moi` → `200 { personne: { identifiant, prenom }, foyer: { id, personnes: [{ identifiant, prenom }] }, deconnexion }`, où `deconnexion` vient de `CAMBUSE_DECONNEXION_URL` (l'adresse de déconnexion d'Authelia, avec retour vers l'application). Les personnes inactives n'y figurent pas.

## Développement local

`CAMBUSE_DEV_USER=alex` tient lieu d'en-tête, seulement si `NODE_ENV` n'est pas `production`. En production, la variable est ignorée et un avertissement est journalisé au démarrage si elle est posée. Un en-tête `Remote-User` réel passe toujours avant la variable.

## Confiance dans l'en-tête

Le serveur croit `Remote-User` parce qu'il n'est joignable que par Traefik, et que Traefik efface tout en-tête `Remote-User` envoyé par le navigateur avant de déléguer l'authentification à Authelia (middleware `forwardAuth`), qui pose le sien. Les deux points sont vérifiés par la brique `deploiement` ; cette brique se contente de le documenter dans le code, là où l'en-tête est lu.

## Fichiers

```
serveur/identite/
  foyers.js         lecture, validation, accord avec la base
  requete.js        crochet onRequest, route /api/moi
  identite.test.js
foyers.dev.yaml     Alex et Sam dans « wazemmes », depart: origine
```

## Tests

Validation (doublon de personne, identifiant mal formé, prénom vide) ; accord avec la base (ajout, mise à jour du prénom, désactivation, foyer retiré gardé) ; crochet : 401, 403, personne active ; `CAMBUSE_DEV_USER` ignoré en production ; `/api/moi` ne liste que les personnes actives du foyer.

## Limites

- **Toujours** : prendre le foyer de la requête dans `request.foyer`, jamais dans un paramètre envoyé par le client.
- **Demander d'abord** : lire un autre en-tête d'Authelia, ajouter un écran de gestion des foyers.
- **Jamais** : accepter `CAMBUSE_DEV_USER` en production, journaliser autre chose que l'identifiant de la personne.

## Critères de réussite

- Une personne du fichier voit son foyer et toutes ses personnes ; une personne hors du fichier voit « Aucun foyer » ; une requête sans en-tête reçoit 401.
- Modifier `foyers.yaml` puis redémarrer suffit à ouvrir un foyer ou à retirer une personne.

## Questions ouvertes

- L'adresse exacte de déconnexion d'Authelia sur le NAS (pour `CAMBUSE_DECONNEXION_URL`).
