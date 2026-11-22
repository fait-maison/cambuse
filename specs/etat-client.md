# Spec : `etat-client`, l'état du foyer dans le navigateur

> Brique de la carte (`architecture.md`). Dépend de : `regles`, `api`, `synchro`. Utilisée par : `pages`. Décisions : ADR 0003, 0005.

## Objectif

Tenir dans le navigateur l'état du foyer, appliquer chaque geste tout de suite (affichage en moins de 500 ms, sans attendre le réseau), le confirmer auprès du serveur, et intégrer en direct les gestes des autres appareils.

## Modèle

```
confirme   { version, etat }   ce que le serveur a confirmé, geste après geste
enAttente  [geste…]            mes gestes envoyés, pas encore revenus par le flux
affiche    = enAttente rejoués sur confirme (avec mon contexte deviné)
```

- **Un geste** : `faire(nom, params)` tire un `id` (`crypto.randomUUID()`), l'ajoute à `enAttente`, recalcule `affiche`, puis envoie `POST /api/gestes/:nom`.
- **Une confirmation** : la réponse de `POST /api/gestes/:nom` (version et contexte du serveur) ou l'événement `geste` du flux, le premier arrivé. Les confirmations avancent `confirme` dans l'ordre strict des versions ; un geste à moi quitte alors `enAttente`. Ma réponse peut arriver avant l'événement d'un autre appareil de version plus petite : elle attend. Le flux, lui, livre dans l'ordre : un trou dans le flux veut dire des gestes manqués, l'état est relu (`GET /api/etat`) et `enAttente` rejoué dessus.
- **Un geste sans effet** (déjà au menu, article déjà à prendre) n'est pas envoyé ; son résultat local (`deja`…) suffit à l'interface.
- **Un refus** (`4xx`, `5xx` ou réseau coupé après un nouvel essai) : le geste quitte `enAttente`, l'affichage revient en arrière, et un message d'erreur s'affiche (texte dans `DESIGN.md`, « Tranché au cadrage technique »). Un nouvel essai réutilise le même `id` : le serveur ne l'applique pas deux fois.
- **Le contexte deviné** : jour local du navigateur (`AAAA-MM-JJ`) et personne connectée ; le contexte du serveur le remplace à la confirmation.
- **Résultats** : `faire` rend une promesse du `resultat` local (par exemple `deja` pour un article déjà à prendre, `ajoutes` pour les basiques), pour que l'interface réagisse sans attendre.

## Au chargement

1. `GET /api/moi` : personne, personnes du foyer, déconnexion. `403 aucun-foyer` → l'écran « Aucun foyer ».
2. `GET /api/etat` : `confirme`. Pendant ce temps, l'écran montre le squelette du design system.
3. Ouverture du flux `EventSource("/api/flux")`.

`visibilitychange` vers visible : si le flux est fermé, le rouvrir (il rattrape par `Last-Event-ID`).

## Interface pour les pages

```jsx
<FoyerProvider>            {/* charge moi + état, ouvre le flux */}
  <App />
</FoyerProvider>

const { etat, moi, faire, pret } = useFoyer();              // useSyncExternalStore
const plats = useLecture((e) => e.menu.map(id => recette(e, id)));  // lectures de regles
faire("ajouter-au-menu", { recette: r.id });
```

**Saisie protégée** : `useSaisieRecette(id)` garde une copie de la recette au moment où la fiche vierge s'ouvre et signale `changee` ou `supprimee` quand un geste d'un autre appareil la touche pendant la saisie (ADR 0005). La saisie elle-même vit dans l'état local du formulaire et n'est jamais remplacée.

## Fichiers

```
app/src/etat/
  magasin.js        confirme, enAttente, affiche ; pur, testable sans React
  reseau.js         fetch des routes, EventSource, nouvel essai
  FoyerProvider.jsx, useFoyer.js, useSaisieRecette.js
  magasin.test.js
```

## Tests

`magasin.js` sans réseau : un geste s'affiche aussitôt ; sa confirmation ne change rien à l'affichage ; un geste d'un autre appareil arrivé avant la confirmation du mien s'intercale correctement ; un refus revient en arrière ; une version sautée déclenche une relecture ; `useSaisieRecette` signale une recette changée ou supprimée par un autre et pas par soi.

## Limites

- **Toujours** : passer par `faire` pour tout changement ; lire l'état avec les lectures de `regles`.
- **Demander d'abord** : une mise en cache hors ligne (le hors-connexion est hors périmètre) ; une bibliothèque d'état.
- **Jamais** : écrire dans le `localStorage` des données du foyer ; appliquer un geste sans l'envoyer.

## Critères de réussite

- Toucher un article le raye en moins de 100 ms sur un téléphone, réseau lent compris.
- Deux appareils qui font des gestes en même temps finissent avec le même état que le serveur.
- Un geste refusé ne laisse aucune trace à l'écran, sauf le message d'erreur.

## Questions ouvertes

Aucune.
