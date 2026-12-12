# Spec : `donnees`, le stockage PostgreSQL

> Brique de la carte (`architecture.md`). Dépend de : `regles` (forme de l'état). Utilisée par : `identite`, `api`, `synchro`. Décisions : ADR 0001, 0002, 0008.

## Objectif

Garder l'état de chaque foyer dans une base PostgreSQL, le charger sous la forme que lisent les règles, écrire ce qu'un geste a changé dans une transaction, mettre en file les gestes d'un même foyer, tenir le journal des gestes, migrer le schéma et semer les données de départ du foyer d'origine.

## Ce que la brique fait et ne fait pas

- Elle fait : connexion, schéma, migrations, `chargerFoyer`, `ecrireDifference`, journal `geste`, données de départ.
- Elle ne fait pas : lire les en-têtes, appliquer une règle, servir HTTP, sauvegarder (CloudNativePG s'en charge, `specs/deploiement.md`).

## Bibliothèque et connexion

`pg` (node-postgres), en JavaScript pur : un `Pool` de quelques connexions (5 au plus), ouvert sur l'adresse `CAMBUSE_BASE` (`postgres://…`). En production, cette adresse vient du secret `<release>-postgres-app` créé par CNPG, jamais des values. Toutes les fonctions sont asynchrones. Délais (audit de sécurité) : 5 s pour obtenir une connexion, 10 s par requête (`statement_timeout`).

Au démarrage, le serveur attend la base (un nouvel essai toutes les 2 s, 60 s au plus, puis il s'arrête et Kubernetes le relance), applique les migrations, puis sème le foyer d'origine.

## Schéma (migration `001-initial.sql`)

Le schéma fait foi dans `serveur/donnees/migrations/001-initial.sql`. Une table par entité, chaque ligne rattachée à son foyer : `foyer` (version), `personne` (identifiant Authelia, prénom, actif), `recette` (ingrédients en `jsonb`), `menu`, `cuisine` (jour en `date`, personne), `enseigne` (teinte de 1 à 6), `produit`, `article` (pris, enseigne), `origine`, `basique`, `garde`, et le journal `geste`.

- **`rang`** sur chaque liste de l'état (recettes, plats cuisinés, menu, enseignes, produits d'une enseigne, articles, origines d'un article, basiques, garde-manger) : relire un foyer rend les listes dans l'ordre exact où les règles les ont laissées. Le journal des plats cuisinés et l'ordre d'ajout en dépendent.
- `cle` = `normaliserIngredient(nom)` : clé primaire `(foyer, cle)` des produits, basiques et ingrédients du garde-manger. Un article pris et un article à prendre de même clé peuvent coexister : la règle « déjà à prendre » vit dans `regles`, pas dans une contrainte.
- **Cloisonnement des foyers** (audit de sécurité, 12 décembre 2026) : les identifiants sont globaux et celui d'une recette nouvelle vient du client. `ecrireDifference` ne change donc jamais le foyer d'une ligne : une écriture qui tomberait sur la ligne d'un autre foyer échoue, et le geste est refusé (`invalide`) sans rien écrire. Les suppressions sont bornées au foyer. La migration `003-foyer-cloisonne.sql` ajoute les clés composées `(foyer, id)` : une ligne de menu, un plat cuisiné, un produit ou un article ne désigne qu'une recette ou une enseigne de son foyer, et aucune cascade ne traverse d'un foyer à l'autre.
- **`garde`** : un `rayon`, « sec » ou « frais » (migration `002-garde-rayon.sql` ; les produits d'avant passent au sec).
- **`origine`** : clé `(article, rang)`, type `recette`, `basique` ou `main` ; l'unicité des origines d'un article est garantie par les règles.
- **`geste`** : identifiant (UUID du client), version (unique par foyer), nom, paramètres et **résultat** en `jsonb`, personne, jour : un geste renvoyé rend sa réponse d'origine (version et contexte compris), sans être rejoué.
- `jour` est une date (`AAAA-MM-JJ`, jour de Paris fourni par le contexte du geste) ; `pg` est réglé pour la rendre telle quelle, en chaîne, sans la convertir en `Date` (pas de décalage de fuseau). Les horodatages sont en UTC.
- `personne.actif = false` : retirée de `foyers.yaml` ; ses plats cuisinés gardent sa trace.
- Les identifiants des données de départ sont préfixés par le foyer (`wazemmes:origine-01`) : ils sont uniques dans la base.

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

const db = await ouvrir(process.env.CAMBUSE_BASE);          // attend la base, applique les migrations
await db.chargerFoyer("wazemmes");                     // → { version, etat } (forme de specs/regles.md)
await db.appliquerGeste("wazemmes", geste, contexte, regle);
// une transaction (voir plus haut) → { version, resultat } ; un geste déjà inscrit (même id) n'est pas rejoué
await db.gestesDepuis("wazemmes", version);            // → [{ version, id, nom, params, contexte }] ou null si le journal ne remonte pas si loin
await db.accorderFoyers(foyers);                       // foyers.yaml : foyers, personnes, semis du foyer d'origine s'il est vide
await db.personne("alex");                             // la personne active et son foyer, ou null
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

**En production**, la bibliothèque vient d'une base locale où elle a été saisie et essayée : `npm run exporter-depart` (`outils/exporter-depart.mjs`) en tire les recettes, les enseignes et ce qu'on y achète, les basiques et le garde-manger (sec et frais), avec des identifiants refaits, sans menu, liste ni plats cuisinés. Le fichier va dans `exports/`, ignoré par git et par l'image ; il atteint la production par les values Helm chiffrées (`depart`), montées en `/config/depart.json`, que lit le serveur par `CAMBUSE_DEPART`. Une bibliothèque mal formée arrête le démarrage. Sans `CAMBUSE_DEPART`, le foyer d'origine reçoit `depart/origine.json`.

## En local

`compose.yaml`, à la racine, fournit un PostgreSQL de la même version majeure que l'image du `Cluster` CNPG (18 au moment du cadrage) : `docker compose up -d base`, adresse `postgres://cambuse:cambuse@localhost:5432/cambuse` (valeur par défaut de `CAMBUSE_BASE` hors production). Ses données vivent dans un volume Docker nommé, hors du dépôt.

## Fichiers

```
serveur/donnees/
  index.js           ouvrir(), chargerFoyer, appliquerGeste, gestesDepuis, accorderFoyers, estPrete, fermer
  difference.js      chargerEtat(client, foyer), ecrireDifference(client, foyer, avant, apres)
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
