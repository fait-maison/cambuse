# Spec : `regles`, les règles du menu et de la liste

> Brique de la carte (`architecture.md`). Dépend de : `design-system` (`js/formats.js`, `js/pastille.js`). Utilisée par : `api`, `donnees`, `etat-client`, `pages`. Décision : ADR 0003.

## Objectif

Écrire une seule fois, pour le client et pour le serveur, les règles de `DESIGN.md` (« Le menu et la liste ») et les cas limites de `PRODUCT.md`. Le point de départ est `prototype/assemble/etat.js` : ses fonctions et leurs commentaires sont la spécification exécutable. Le prototype reste figé ; `regles/` en est une copie qui évolue.

## Ce que la brique fait et ne fait pas

- Elle fait : la forme de l'état d'un foyer, les lectures (journal, derniers plats cuisinés, bibliothèque triée, statut d'une recette, ingrédients laissés de côté), et un **geste** par action de l'interface, appliqué à un état.
- Elle ne fait pas : ni stockage, ni réseau, ni HTML, ni date courante, ni hasard.

## Forme de l'état

```js
/** L'état d'un foyer, tel que le lisent les règles et l'interface. */
{
  recettes: [{ id, nom, ingredients: [nom…] }],          // noms en minuscules
  cuisines: [{ id, recette, jour: "AAAA-MM-JJ", personne }], // personne : identifiant Authelia
  menu: [idRecette…],                                     // l'ordre d'ajout
  enseignes: [{ id, nom, teinte: 1…6, produits: [nom…] }],// dans l'ordre de parcours
  basiques: [nom…],
  garde: [{ nom, rayon: "sec" | "frais" }],   // deux rayons, le même comportement
  articles: [{ id, nom, pris, enseigne: id | null, origines: [{ type: "recette", recette } | { type: "basique" } | { type: "main" }] }],
}
```

Deux noms désignent le même article quand `normaliserIngredient` (design system) les rend identiques : « carotte » et « carottes », « Oignon » et « oignon ».

## Les gestes

Un geste est `{ id, nom, params }`. `id` est un UUID tiré par le client ; le **contexte** `{ jour, personne }` est fourni par l'appelant (le serveur fait foi, le client le devine en attendant la confirmation).

```js
import { appliquer } from "../regles/index.js";

// Pure : ne modifie pas `etat`, rend un nouvel état.
const { etat: apres, resultat } = appliquer(etat, geste, { jour: "2026-11-22", personne: "alex" });
// resultat : { ok: true, … } ou { ok: false, erreur: "introuvable" | "invalide" }
```

Les identifiants des lignes créées dérivent de l'identifiant du geste (`${geste.id}:0`, `${geste.id}:1`…), dans l'ordre de création : le client et le serveur obtiennent les mêmes.

| Geste (`nom`) | Paramètres | Règle (d'après `etat.js`) |
|---|---|---|
| `ajouter-au-menu` | `recette` | Le plat rejoint le menu ; ses ingrédients rejoignent la liste, sauf ceux du garde-manger et ceux déjà à prendre (l'origine s'y ajoute). Déjà au menu : rien. |
| `retirer-du-menu` | `recette` | Le plat quitte le menu ; ses ingrédients encore à prendre qui n'ont plus d'autre origine partent ; les articles pris restent. |
| `marquer-cuisinee` | `recette` | Un plat cuisiné daté du jour du contexte, avec sa personne ; le plat quitte le menu ; la liste ne bouge pas. |
| `enlever-tampon` | `cuisine` | Le plat cuisiné disparaît. Si c'était le dernier tampon de la recette et qu'il comptait parmi les 6 derniers plats cuisinés, le plat revient au menu ; la liste ne bouge pas. |
| `ajouter-basiques` | — | Les basiques qui ne sont pas déjà à prendre rejoignent la liste ; `resultat.ajoutes` en donne le nombre. |
| `ajouter-article` | `nom`, `enseigne?` | Mis en minuscules. Déjà à prendre : rien, `resultat.deja` désigne la ligne. Sinon un article d'origine « main » ; avec une enseigne, le produit y est rattaché. |
| `prendre` / `reprendre` | `article` | L'article passe pris / à prendre. Déjà dans cet état : rien (jamais de bascule). |
| `retirer-pris` | — | Les articles pris partent ; `resultat.retires` en donne le nombre. |
| `choisir-enseigne` | `article`, `enseigne` | L'article change d'enseigne ; le produit est rattaché à cette enseigne et détaché des autres. |
| `enregistrer-recette` | `recette`, `nom`, `texte` | Nom et ingrédients en minuscules, ingrédients découpés (`decouperIngredients`). Recette inconnue : elle est créée avec cet identifiant (y compris une recette supprimée entre-temps). Au menu : ses ingrédients sont retirés puis rajoutés. |
| `supprimer-recette` | `recette` | Au menu : retirée du menu d'abord. La recette et ses plats cuisinés disparaissent. |
| `ajouter-basique` / `retirer-basique` | `nom` | Un nouveau basique rejoint aussi la liste s'il n'y est pas déjà à prendre. |
| `ajouter-garde` / `retirer-garde` | `nom`, `rayon?` (« sec » par défaut, ou « frais ») | Ajouter (dans l'autre rayon, un produit déjà au garde-manger y passe) : l'ingrédient quitte aussitôt la liste s'il y est à prendre (quelle que soit son origine ; un article pris reste) ; `resultat.retires`. Retirer : il rejoint la liste s'il sert à un plat au menu. |
| `ajouter-enseigne` | `nom` | Casse gardée, espaces réduits ; teinte = (nombre d'enseignes modulo 6) + 1. |
| `renommer-enseigne` | `enseigne`, `nom` | Nom vide : rien. |
| `deplacer-enseigne` | `enseigne`, `sens` (−1, +1) | L'ordre de parcours. |
| `placer-enseigne` | `enseigne`, `apres?` | L'ordre de parcours : l'enseigne se pose juste après `apres`, ou en tête sans lui (glisser-déposer de Foyer). |
| `supprimer-enseigne` | `enseigne` | Ses articles repassent « À répartir ». |
| `ajouter-produit` / `retirer-produit` | `enseigne`, `nom` | Ce qu'on achète dans l'enseigne ; les articles de ce nom suivent. |

**Plafonds** (audit de sécurité, 12 décembre 2026) : 2 000 recettes, 100 ingrédients par recette, 1 000 articles, 50 enseignes, 500 produits par enseigne, 500 basiques, 500 au garde-manger, 50 000 plats cuisinés (`PLAFONDS`). Un geste qui ferait grossir une liste au-delà rend `invalide` ; une liste déjà au-delà peut toujours rétrécir.

Un paramètre qui désigne une ligne absente rend `{ ok: false, erreur: "introuvable" }` et l'état inchangé, sauf pour `enregistrer-recette` (création). Un paramètre mal formé rend `invalide`.

## Écarts avec `etat.js`

- Plus d'identifiants tirés de `Date.now()` ni de compteur : ils dérivent du geste.
- `basculerPris` laisse place à `prendre` et `reprendre` (ADR 0005).
- `nommerFoyer` disparaît (le foyer n'a pas de nom).
- Les origines d'un article deviennent des objets typés (`{ type: "recette", recette }`, `{ type: "basique" }`, `{ type: "main" }`) au lieu de chaînes mêlées, à l'image de la table `origine`.
- Un plat cuisiné a un identifiant et sa personne ; `enleverTampon` le désigne par son identifiant, plus par sa date.
- `creerEtat` laisse place à `etatVide()` et à l'état chargé par `donnees`.
- Les fonctions modifient une copie (`structuredClone`) : `appliquer` est pure.
- Le journal range les plats cuisinés le même jour du dernier marqué au premier (l'ordre de `cuisines`, gardé par la base).
- Lectures ajoutées pour l'interface : `groupes` (les articles par enseigne, puis « À répartir »), `cuisineDu` (le plat cuisiné que désigne un tampon), `article`, `aPrendre`, `nombrePlats` (les plats d'où vient un article, sans compter un basique ni un ajout à la main : « (x2) » dans la liste).
- Chaque geste déclare ses paramètres (`GESTES`) ; `schemaParams` en tire le schéma JSON du serveur, `paramsValides` la même vérification côté client.

## Fichiers

```
regles/
  index.js        appliquer(), GESTES (nom → règle), lectures réexportées
  etat.js         etatVide(), meme(), lectures (journal, derniers, statut, bibliotheque…)
  menu.js         menu, plats cuisinés, tampons
  liste.js        articles, basiques, garde-manger, enseignes des articles
  recettes.js     enregistrer, supprimer
  foyer.js        enseignes, produits, basiques, garde-manger
  regles.test.js  scénarios
```

## Style

Le style d'`etat.js` : des fonctions courtes, nommées en français à l'infinitif, un commentaire qui dit la règle et pas le code.

```js
/** Retire ses ingrédients encore à prendre qui ne servent à rien d'autre ; les articles pris restent. */
function retirerIngredients(e, id) {
  e.articles = e.articles.filter((a) => {
    if (!a.origines.some((o) => o.recette === id)) return true;
    a.origines = a.origines.filter((o) => o.recette !== id);
    return a.pris || a.origines.length > 0;
  });
}
```

## Tests

Vitest, `npm test -- regles`. Un scénario par ligne du tableau des gestes et par cas limite de `PRODUCT.md`, au moins :

- un ingrédient déjà à prendre n'est pas ajouté deux fois ; « carotte » et « carottes » ne font qu'un ;
- retirer un plat garde les articles pris, ceux d'un autre plat, d'un basique ou ajoutés à la main ;
- un ingrédient du garde-manger n'entre pas dans la liste ;
- enlever le dernier tampon d'un plat parmi les 6 derniers le remet au menu ; un tampon plus ancien, non ;
- supprimer une recette au menu retire ses ingrédients à prendre et ses plats cuisinés ;
- supprimer une enseigne remet ses articles « À répartir » ;
- deux `prendre` du même article le laissent pris ;
- `appliquer` ne modifie jamais l'état reçu, et deux appels avec le même geste et le même contexte rendent des états égaux (déterminisme).

## Limites

- **Toujours** : garder les règles pures et déterministes ; ajouter le scénario avant de changer une règle ; reporter dans `DESIGN.md` ou `PRODUCT.md` une règle qui change de sens.
- **Demander d'abord** : un geste nouveau ou retiré, un changement de la forme de l'état (il touche `donnees` et `etat-client`).
- **Jamais** : lire l'horloge, tirer au hasard, importer quoi que ce soit du serveur ou de React.

## Critères de réussite

- Tous les gestes du tableau existent, avec leurs scénarios, et `npm test -- regles` passe.
- Le même module est importé par `serveur/` et par `app/` sans adaptation.
- Chaque cas limite de `PRODUCT.md` a son test.

## Questions ouvertes

Aucune.
