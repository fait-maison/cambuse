# Spec : `donnees`, le stockage PostgreSQL

> Brique de la carte (`architecture.md`). Dépend de : `regles` (forme de l'état). Utilisée par : `identite`, `api`, `synchro`. Décisions : ADR 0001, 0002, 0008.

## Objectif

Garder l'état de chaque foyer dans une base PostgreSQL, le charger sous la forme que lisent les règles, écrire ce qu'un geste a changé dans une transaction, mettre en file les gestes d'un même foyer, tenir le journal des gestes, migrer le schéma et semer les données de départ du foyer d'origine.

## Ce que la brique fait et ne fait pas

- Elle fait : connexion, schéma, migrations, `chargerFoyer`, `ecrireDifference`, journal `geste`, données de départ.
- Elle ne fait pas : lire les en-têtes, appliquer une règle, servir HTTP, sauvegarder (CloudNativePG s'en charge, `specs/deploiement.md`).

## Bibliothèque et connexion

`pg` (node-postgres), en JavaScript pur : un `Pool` de quelques connexions (5 au plus), ouvert sur l'adresse `VP_BASE` (`postgres://…`). En production, cette adresse vient du secret `<release>-postgres-app` créé par CNPG, jamais des values. Toutes les fonctions sont asynchrones.

Au démarrage, le serveur attend la base (un nouvel essai toutes les 2 s, 60 s au plus, puis il s'arrête et Kubernetes le relance), applique les migrations, puis sème le foyer d'origine.

## Schéma (migration `001-initial.sql`)

```sql
CREATE TABLE foyer     (id text PRIMARY KEY, version integer NOT NULL DEFAULT 0, depart text, cree_le timestamptz NOT NULL DEFAULT now());
CREATE TABLE personne  (identifiant text PRIMARY KEY, foyer text NOT NULL REFERENCES foyer(id), prenom text NOT NULL, actif boolean NOT NULL DEFAULT true);
CREATE TABLE recette   (id text PRIMARY KEY, foyer text NOT NULL REFERENCES foyer(id), nom text NOT NULL, ingredients jsonb NOT NULL DEFAULT '[]', cree_le timestamptz NOT NULL, modifie_le timestamptz NOT NULL);
CREATE TABLE menu      (foyer text NOT NULL REFERENCES foyer(id), recette text NOT NULL REFERENCES recette(id) ON DELETE CASCADE, rang integer NOT NULL, PRIMARY KEY (foyer, recette));
CREATE TABLE cuisine   (id text PRIMARY KEY, foyer text NOT NULL REFERENCES foyer(id), recette text NOT NULL REFERENCES recette(id) ON DELETE CASCADE, jour date NOT NULL, personne text REFERENCES personne(identifiant));
CREATE TABLE enseigne  (id text PRIMARY KEY, foyer text NOT NULL REFERENCES foyer(id), nom text NOT NULL, teinte integer NOT NULL, rang integer NOT NULL);
CREATE TABLE produit   (foyer text NOT NULL REFERENCES foyer(id), cle text NOT NULL, nom text NOT NULL, enseigne text NOT NULL REFERENCES enseigne(id) ON DELETE CASCADE, PRIMARY KEY (foyer, cle));
CREATE TABLE article   (id text PRIMARY KEY, foyer text NOT NULL REFERENCES foyer(id), nom text NOT NULL, cle text NOT NULL, pris boolean NOT NULL DEFAULT false, enseigne text REFERENCES enseigne(id) ON DELETE SET NULL, rang integer NOT NULL);
CREATE TABLE origine   (article text NOT NULL REFERENCES article(id) ON DELETE CASCADE, type text NOT NULL CHECK (type IN ('recette','basique','main')), recette text, UNIQUE NULLS NOT DISTINCT (article, type, recette));
CREATE TABLE basique   (foyer text NOT NULL REFERENCES foyer(id), cle text NOT NULL, nom text NOT NULL, rang integer NOT NULL, PRIMARY KEY (foyer, cle));
CREATE TABLE garde     (foyer text NOT NULL REFERENCES foyer(id), cle text NOT NULL, nom text NOT NULL, PRIMARY KEY (foyer, cle));
CREATE TABLE geste     (id text PRIMARY KEY, foyer text NOT NULL REFERENCES foyer(id), version integer NOT NULL, nom text NOT NULL, params jsonb NOT NULL, personne text, jour date NOT NULL, recu_le timestamptz NOT NULL DEFAULT now(), UNIQUE (foyer, version));
CREATE INDEX cuisine_recette ON cuisine (foyer, recette, jour);
CREATE INDEX article_foyer ON article (foyer, cle);
```

- `cle` = `normaliserIngredient(nom)`. Un produit appartient à une seule enseigne du foyer, un basique et un ingrédient du garde-manger n'existent qu'une fois. Un article pris et un article à prendre de même clé peuvent coexister : la règle « déjà à prendre » vit dans `regles`, pas dans une contrainte.
- `UNIQUE NULLS NOT DISTINCT` (PostgreSQL 15 et plus) : une origine « basique » ou « main », sans recette, ne se compte qu'une fois par article.
- `rang` garde l'ordre d'ajout (menu, articles, basiques) et l'ordre de parcours (enseignes).
- `jour` est une date (`AAAA-MM-JJ`, jour de Paris fourni par le contexte du geste) ; `pg` est réglé pour la rendre telle quelle, en chaîne, sans la convertir en `Date` (pas de décalage de fuseau). Les horodatages sont en UTC.
- `personne.actif = false` : retirée de `foyers.yaml` ; ses plats cuisinés gardent son prénom.

## Un geste, dans l'ordre

```sql
BEGIN;
SELECT version FROM foyer WHERE id = $1 FOR UPDATE;   -- met en file les gestes du même foyer
SELECT … FROM geste WHERE id = $2;                    -- déjà inscrit : on rend la réponse d'origine, ROLLBACK
-- chargerFoyer, regle.appliquer, ecrireDifference
UPDATE foyer SET version = version + 1 WHERE id = $1;
INSERT INTO geste (…) VALUES (…);
COMMIT;
```

Le verrou sur la ligne du foyer garantit que deux gestes simultanés du même foyer (deux téléphones en magasin) s'appliquent l'un après l'autre, chacun sur l'état laissé par le précédent, et que les versions du journal se suivent sans trou. Un geste d'un autre foyer n'attend pas.

## Interface

```js
import { ouvrir } from "./serveur/donnees/index.js";

const db = await ouvrir(process.env.VP_BASE);          // attend la base, applique les migrations
await db.chargerFoyer("wazemmes");                     // → { version, etat } (forme de specs/regles.md)
await db.appliquerGeste("wazemmes", geste, contexte, regle);
// une transaction (voir plus haut) → { version, resultat } ; un geste déjà inscrit (même id) n'est pas rejoué
await db.gestesDepuis("wazemmes", version);            // → [{ version, id, nom, params, contexte }] ou null si le journal ne remonte pas si loin
await db.semerOrigine("wazemmes");                     // si le foyer est vide
await db.estPrete();                                   // SELECT 1, pour la sonde de disponibilité
await db.fermer();
```

`ecrireDifference(client, avant, apres)` compare les deux états table par table, par identifiant ou par clé, et n'écrit que les lignes ajoutées, modifiées ou retirées, sur la connexion de la transaction. Un foyer compte quelques dizaines de recettes et d'articles : le charger entièrement à chaque geste reste de l'ordre de la milliseconde.

## Migrations

`serveur/donnees/migrations/NNN-nom.sql`, appliquées dans l'ordre au démarrage. Une table `migration (numero integer PRIMARY KEY, nom text, appliquee_le timestamptz)` note celles qui sont passées. L'ensemble se fait sous `pg_advisory_lock` (deux pods qui démarrent ensemble ne migrent jamais en même temps), chaque migration dans sa transaction : une migration ratée est annulée en entier et le serveur s'arrête. Une migration ne se modifie plus une fois livrée ; on en ajoute une autre.

## Sauvegardes

Aucune dans l'application : CNPG archive les journaux en continu et fait une sauvegarde complète chaque nuit, 14 jours gardés ; restaurer, c'est créer un nouveau `Cluster` depuis une sauvegarde, à un instant donné (`specs/deploiement.md`, procédure dans `README.md`).

## Données de départ

`serveur/donnees/depart/origine.json`, produit une fois depuis `src/data/demoData.js`, `defaultEnseignes.js` et les produits récurrents d'`App.jsx` : 26 recettes (nom et ingrédients en minuscules, champ `protein` et favoris laissés de côté), 6 enseignes dans leur ordre (casse gardée, sans produits rattachés), 4 basiques (« yaourts nature », « œufs bio », « pain au levain », « lait d'avoine »), garde-manger, menu, liste et plats cuisinés vides. Semé au démarrage, dans une transaction, dans le foyer marqué `depart: origine`, s'il n'a aucune recette, aucune enseigne et aucun basique ; jamais ensuite.

## En local

`compose.yaml`, à la racine, fournit un PostgreSQL de la même version majeure que l'image du `Cluster` CNPG (18 au moment du cadrage) : `docker compose up -d base`, adresse `postgres://veggie:veggie@localhost:5432/veggie` (valeur par défaut de `VP_BASE` hors production). Ses données vivent dans un volume Docker nommé, hors du dépôt.

## Fichiers

```
serveur/donnees/
  index.js           ouvrir(), chargerFoyer, appliquerGeste, gestesDepuis, estPrete, fermer
  difference.js      ecrireDifference(client, avant, apres)
  migrations.js      lecture et application des migrations
  migrations/001-initial.sql
  depart/origine.json, depart.js
  base-test.js       un schéma jetable par fichier de test
  donnees.test.js
compose.yaml         PostgreSQL de développement et de test
```

## Tests

Vitest sur le PostgreSQL de `compose.yaml` en local et sur le service `postgres` de la CI. Chaque fichier de test crée un schéma jetable (`search_path` réglé sur le pool), y applique les migrations et le supprime à la fin : les fichiers tournent en parallèle sans se gêner.

Cas : migrations sur une base vide, puis une seconde fois sans effet ; aller-retour `chargerFoyer` après chaque geste du tableau de `specs/regles.md` (l'état relu égale l'état calculé) ; un geste rejoué n'est pas appliqué deux fois ; **deux gestes lancés en même temps sur le même foyer** (deux `prendre`, ou `prendre` et `retirer-pris`) donnent des versions qui se suivent et l'état attendu ; `gestesDepuis` ; supprimer une recette efface ses plats cuisinés et ses lignes de menu ; supprimer une enseigne remet ses articles à `NULL` ; un `jour` relu est la même chaîne `AAAA-MM-JJ` ; le semis n'a lieu qu'une fois.

## Limites

- **Toujours** : passer par `appliquerGeste` pour écrire ; une migration par changement de schéma ; requêtes paramétrées (`$1`), jamais de SQL construit par concaténation.
- **Demander d'abord** : modifier une migration déjà livrée, changer de bibliothèque, toucher au `Cluster` CNPG ou à ses sauvegardes.
- **Jamais** : écrire hors transaction ou sans le verrou du foyer ; mettre l'adresse de la base ou son mot de passe dans le dépôt ou les values ; modifier la base de production à la main.

## Critères de réussite

- Un état relu après n'importe quelle suite de gestes égale l'état calculé par `regles`, y compris quand deux appareils du foyer envoient des gestes au même instant.
- Une base vide se crée et se migre au démarrage.
- Le foyer d'origine démarre avec ses 26 recettes, 6 enseignes et 4 basiques, en minuscules (sauf les enseignes).

## Questions ouvertes

- Durée de vie du journal `geste` : tout garder (il sert aux mesures de `PRODUCT.md`) ou tronquer au-delà d'un an. Proposé : tout garder, il pèse peu.
