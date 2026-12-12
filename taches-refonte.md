# Tâches de la refonte

> Découpage de la carte des briques (`architecture.md`) en tâches, suivies dans ce fichier (pas d'issues GitHub pour l'instant). Chaque tâche renvoie à la spec de sa brique (`specs/`), qui fait foi pour le détail.
>
> **Avancement** : T1 à T26 faites (en ligne le 12 décembre 2026 sur https://cambuse.abmania.org) ; au 22 novembre 2026, T1 à T25 faites, chacune commitée (sans push) ; les points de contrôle 1 et 2 sont passés, sauf la relecture avec la personne. Restent T26 (mise en ligne sur le NAS), T27 (audit), T28 (bascule) et, au point de contrôle 3, le mode sombre, Lighthouse et la relecture. Une pile locale Traefik + Authelia permet d'essayer l'application comme sur le NAS (`README.md`).
>
> Taille : **S** 1 à 2 fichiers, **M** 3 à 5, **L** à découper. Vérification commune à toutes les tâches : `npm test` et `npm run jetons` verts, `npm run build` réussi, la spec relue et mise à jour si la tâche l'a fait bouger.

## Phase 0 : socle

### T1. Arborescence, scripts et Vitest
Créer `app/` (Vite, alias `@ds`, une page qui importe `@ds/styles/cambuse.css` et affiche le titre), `serveur/` (Fastify, `GET /api/sante`), `regles/` vide, `foyers.dev.yaml` ; scripts `dev`, `test`, `jetons`, `build`, `start` ; l'ancienne application reste lançable (`npm run ancienne`).
- [x] `npm run dev` ouvre la nouvelle page et le serveur répond sur `/api/sante` par le proxy de Vite.
- [x] `npm test` lance Vitest (un test témoin).
- [x] L'ancienne application démarre toujours.
- Dépend de : rien. Fichiers : `package.json`, `app/index.html`, `app/vite.config.js`, `app/src/main.jsx`, `serveur/index.js`. **M**. Spec : `architecture.md` (arborescence, commandes).

### T2. CI : jetons, tests, build
`.github/workflows/ci.yml` sur chaque push et pull request ; `docker-build.yml` attend la réussite des tests.
- [x] Un push lance `npm run jetons`, `npm test`, `npm run build`.
- [x] Un test en échec empêche l'image d'être construite.
- Le service `postgres` de la CI arrive avec T6.
- Dépend de : T1. Fichiers : `.github/workflows/ci.yml`, `docker-build.yml`. **S**. Spec : `specs/deploiement.md`.

## Phase 1 : règles

### T3. Règles du menu et des plats cuisinés
`regles/` : forme de l'état, `etatVide`, lectures (journal, derniers, tampons, statut, bibliothèque), `appliquer`, gestes `ajouter-au-menu`, `retirer-du-menu`, `marquer-cuisinee`, `enlever-tampon`.
- [x] Chaque geste a ses scénarios, dont la règle du dernier tampon parmi les 6 derniers.
- [x] `appliquer` ne modifie pas l'état reçu et produit des identifiants dérivés du geste.
- Dépend de : T1. Fichiers : `regles/index.js`, `etat.js`, `menu.js`, `regles.test.js`. **M**. Spec : `specs/regles.md`.

### T4. Règles de la liste de courses
Gestes `ajouter-basiques`, `ajouter-article`, `prendre`, `reprendre`, `retirer-pris`, `choisir-enseigne` ; garde-manger et origines.
- [x] Les cas limites de `PRODUCT.md` sur la liste ont chacun leur test (déjà à prendre, carotte = carottes, articles pris gardés, origines multiples).
- [x] Deux `prendre` du même article le laissent pris.
- Dépend de : T3. Fichiers : `regles/liste.js`, `regles.test.js`. **S**. Spec : `specs/regles.md`.

### T5. Règles des recettes et du foyer
Gestes `enregistrer-recette`, `supprimer-recette`, basiques, garde-manger, enseignes (ajouter, renommer, déplacer, supprimer), produits.
- [x] Une recette enregistrée au menu met la liste à jour ; une recette supprimée emporte ses plats cuisinés.
- [x] Supprimer une enseigne remet ses articles « À répartir » ; un nouveau basique rejoint la liste.
- [x] Test de déterminisme : même état, même geste, même contexte → même résultat, pour tous les gestes.
- Dépend de : T4. Fichiers : `regles/recettes.js`, `foyer.js`, `regles.test.js`. **M**. Spec : `specs/regles.md`.

### Point de contrôle 1
- [x] Tous les gestes du tableau de `specs/regles.md` existent et sont testés.
- [ ] Relecture avec la personne avant le serveur.

## Phase 2 : serveur

### T6. Base PostgreSQL et application d'un geste
`compose.yaml` (PostgreSQL local) ; `serveur/donnees/` : `pg`, migrations sous verrou consultatif, `001-initial.sql`, `chargerFoyer`, `ecrireDifference`, `appliquerGeste` (transaction, verrou du foyer, version, journal, idempotence), `gestesDepuis`, schéma jetable pour les tests ; service `postgres` dans la CI.
- [x] Après chaque geste de `regles`, l'état relu égale l'état calculé.
- [x] Un geste renvoyé avec le même `id` n'est pas rejoué ; deux gestes simultanés du même foyer donnent des versions qui se suivent et l'état attendu.
- [x] `npm test` passe en local (base de `compose.yaml`) et dans la CI.
- Dépend de : T5. Fichiers : `compose.yaml`, `serveur/donnees/index.js`, `difference.js`, `migrations.js`, `migrations/001-initial.sql`, `base-test.js`, `donnees.test.js`, `.github/workflows/ci.yml`. **M**, à couper en deux si besoin (base et migrations, puis gestes). Spec : `specs/donnees.md`.

### T7. Données de départ
`depart/origine.json` produit depuis `src/data/` (minuscules) et semé une fois, dans une transaction ; attente de la base au démarrage ; `estPrete` pour la sonde de disponibilité.
- [x] Le foyer `depart: origine` reçoit 26 recettes, 6 enseignes, 4 basiques, une seule fois.
- [x] Le serveur démarré avant la base l'attend, puis migre et sème.
- Dépend de : T6. Fichiers : `serveur/donnees/depart.js`, `depart/origine.json`, `index.js`, `donnees.test.js`. **S**. Spec : `specs/donnees.md`.

### T8. Identité et foyers (#5)
`serveur/identite/` : lecture et validation de `foyers.yaml`, accord avec la base, crochet `onRequest`, `GET /api/moi`, `CAMBUSE_DEV_USER` hors production.
- [x] 401 sans en-tête, 403 `aucun-foyer` hors du fichier, personne active sinon.
- [x] Un fichier invalide (personne dans deux foyers) arrête le démarrage avec un message clair.
- Dépend de : T6. Fichiers : `serveur/identite/foyers.js`, `requete.js`, `identite.test.js`, `foyers.dev.yaml`. **M**. Spec : `specs/identite.md`.

### T9. Routes de l'état et des gestes
`serveur/app.js`, `gestes.js`, `statique.js` : `GET /api/sante`, `GET /api/pret`, `GET /api/etat`, `POST /api/gestes/:nom` (schémas, erreurs), fichiers du build et repli `index.html`, en-têtes de sécurité.
- [x] Chaque geste passe de bout en bout par `inject` ; geste inconnu, corps invalide et ligne introuvable ont leur réponse.
- [x] Une personne ne peut ni lire ni modifier un autre foyer.
- Dépend de : T7, T8. Fichiers : `serveur/app.js`, `gestes.js`, `statique.js`, `index.js`, `api.test.js`. **M**. Spec : `specs/api.md`.

### T10. Flux SSE
`serveur/synchro/flux.js` : `GET /api/flux`, registre par foyer, battements, rattrapage par `Last-Event-ID`, `recharger`.
- [x] Deux connexions du même foyer reçoivent un geste ; un autre foyer ne reçoit rien.
- [x] Une reconnexion rattrape les gestes manqués dans l'ordre.
- Dépend de : T9. Fichiers : `serveur/synchro/flux.js`, `synchro.test.js`, `serveur/app.js`. **S**. Spec : `specs/synchro.md`.

### Point de contrôle 2
- [x] Avec `npm start` et `CAMBUSE_DEV_USER`, un foyer se lit et se modifie par `curl`, et deux `curl -N /api/flux` reçoivent les gestes.
- [ ] Relecture avec la personne avant le client.

## Phase 3 : composants (en parallèle dès T1)

### T11. Banc d'équivalence et premières parties
Le test d'équivalence (happy-dom, `renderToStaticMarkup`) ; `Icone`, `Bouton`, `BoutonIcone`, `Segment`, `Champ`, `ZoneIngredients`, `Pastille`, `Tampon`, `TamponDate` ; police auto-hébergée.
- [x] Le test compare chaque composant à sa fonction sur les exemples du catalogue et montre les deux HTML en cas d'écart.
- [x] Ces composants passent le test ; aucune requête vers Google Fonts.
- Dépend de : T1. Fichiers : `app/src/composants/equivalence.test.jsx`, `Icone.jsx`, `Bouton.jsx`, `Champ.jsx`, `Pastille.jsx`, `Tampon.jsx`. **M**. Spec : `specs/composants.md`.

### T12. Les fiches
`FicheRangee`, `FichePosee`, `FicheOuverte`, `FicheVierge`, `LigneIngredient`, avec leurs rappels (`onOuvrir`, `onAjouterAuMenu`, `onCuisinee`, `onEnleverTampon`, `onModifier`, `onSupprimer`…).
- [x] Équivalence sur toutes les positions et tous les statuts du catalogue.
- Dépend de : T11. Fichiers : `app/src/composants/Fiche.jsx`, `equivalence.test.jsx`. **M**. Spec : `specs/composants.md`.

### T13. Feuilles, lignes et onglets
`Feuille`, `LigneArticle`, `LigneEntree`, `LigneAjout`, `ChoixEnseigne`, `Onglet`, `Onglets`.
- [x] Équivalence sur tous les états du catalogue (pris, basique, poignée, à répartir).
- Dépend de : T11. Fichiers : `app/src/composants/Feuille.jsx`, `Ligne.jsx`, `Onglet.jsx`, `equivalence.test.jsx`. **M**. Spec : `specs/composants.md`.

### T14. Navigation, personnes, états communs et ambiance
`Navigation` (liens wouter), `IndexAZ`, `Personne`, `Message`, `Confirmation`, `Vide`, `Squelette`, `Ambiance`, `Halo`.
- [x] Équivalence pour tous ; `npm run jetons` étendu à `app/src/` et vert.
- Dépend de : T11. Fichiers : `app/src/composants/Navigation.jsx`, `Personne.jsx`, `Etats.jsx`, `Ambiance.jsx`, `equivalence.test.jsx`. **M**. Spec : `specs/composants.md`.

## Phase 4 : client

### T15. État du foyer dans le navigateur
`app/src/etat/` : magasin (confirmé, en attente, affiché), réseau (routes, `EventSource`, nouvel essai), `FoyerProvider`, `useFoyer`, `useSaisieRecette` ; écrans de chargement et « Aucun foyer ».
- [x] Un geste s'affiche avant la réponse du serveur ; un refus revient en arrière avec le message d'échec.
- [x] Un geste d'un autre appareil s'intercale correctement ; une version sautée relit l'état.
- Dépend de : T10, T14. Fichiers : `app/src/etat/magasin.js`, `reseau.js`, `FoyerProvider.jsx`, `useSaisieRecette.js`, `magasin.test.js`. **M**. Spec : `specs/etat-client.md`.

### T16. Coquille et adresses
Routes wouter de l'ADR 0006, navigation (en bas au téléphone, en haut à l'ordinateur), ambiance d'écran, « Recette introuvable », titre de document et focus à chaque changement d'adresse, mise en page de `prototype/assemble/style.css`.
- [x] Chaque adresse ouvre son écran ; le retour ferme une fiche ; `/` mène à `/menu`.
- Dépend de : T15. Fichiers : `app/src/App.jsx`, `coquille/Coquille.jsx`, `pages/Introuvable.jsx`, `mise-en-page.css`. **M**. Spec : `specs/pages.md`.

### T17. Recettes : bibliothèque et fiche
Recherche (nom ou ingrédient), tri (A–Z ou dernière fois cuisinée), index A–Z au téléphone, fiche ouverte (plein écran ou à côté), ajouter au menu et retirer du menu.
- [x] Parcours « Remplir le menu » de bout en bout contre le serveur, au téléphone et à l'ordinateur.
- Dépend de : T12, T16. Fichiers : `app/src/pages/Recettes.jsx`, `Fiche.jsx`, `Recettes.test.jsx`. **M**. Spec : `specs/pages.md`.

### T18. Ajouter, modifier et supprimer une recette
Fiche vierge (`/recettes/nouvelle`, `/recettes/:recette/modifier`), annuler sans confirmation, suppression confirmée en place, avertissement « Modifiée / Supprimée sur un autre appareil. ».
- [x] Parcours « Ajouter une recette » ; la suppression se confirme en place, Échap la referme.
- [x] Une modification faite sur un autre appareil pendant la saisie affiche l'avertissement sans toucher la saisie.
- Dépend de : T17. Fichiers : `app/src/pages/Saisie.jsx`, `Fiche.jsx`, `Saisie.test.jsx`. **M**. Spec : `specs/pages.md`.

### T19. Au menu
Plats à cuisiner, « Cuisinée », les 6 derniers plats cuisinés, tampons enlevables, fiche à côté à l'ordinateur, « Ajouter des plats », état vide.
- [x] Parcours « Cuisiner » ; enlever le dernier tampon d'un plat récent le remet au menu.
- Dépend de : T17. Fichiers : `app/src/pages/AuMenu.jsx`, `AuMenu.test.jsx`. **S**. Spec : `specs/pages.md`.

### T20. Historique (#14)
Plats cuisinés par mois, les plus récents d'abord, « + » pour remettre au menu, fiche à côté, état vide.
- [x] Remettre un plat au menu depuis l'historique ajoute ses ingrédients à la liste.
- Dépend de : T19. Fichiers : `app/src/pages/Historique.jsx`, `Historique.test.jsx`. **S**. Spec : `specs/pages.md`.

### T21. Courses : la liste
Feuilles par enseigne (onglets au téléphone, côte à côte à l'ordinateur), compteur, prendre et reprendre, ajouter un article (doublon signalé), « Ajouter les basiques », garde-manger en bas, « Retirer les articles pris » confirmé en place, état vide.
- [x] Parcours « Faire les courses » hors répartition ; deux appareils voient les articles rayés en direct.
- Dépend de : T13, T16. Fichiers : `app/src/pages/Courses.jsx`, `Courses.test.jsx`. **M**. Spec : `specs/pages.md`.

### T22. Courses : répartition par enseigne
Glisser-déposer à l'ordinateur (poignée, feuille cible marquée), « Choisir l'enseigne » au téléphone, feuille ou onglet « À répartir », enseigne retenue.
- [x] Un article déplacé garde son enseigne la fois suivante ; glisser vers « À répartir » ne fait rien.
- Dépend de : T21. Fichiers : `app/src/pages/Courses.jsx`, `Courses.test.jsx`. **S**. Spec : `specs/pages.md`.

### T23. Foyer
Basiques, garde-manger, enseignes (ajouter, renommer, déplacer, supprimer confirmé en place), ce qu'on y achète, personnes du foyer avec avatar, « Se déconnecter ».
- [x] Toutes les actions de Foyer passent par des gestes et se voient en direct sur un autre appareil.
- Dépend de : T16. Fichiers : `app/src/pages/Foyer.jsx`, `Foyer.test.jsx`. **M**. Spec : `specs/pages.md`.

### Point de contrôle 3
- [ ] Les quatre parcours de `PRODUCT.md` se font de bout en bout, au téléphone et à l'ordinateur, en clair et en sombre.
- [ ] Clavier, focus, Lighthouse (accessibilité 95 ou plus, premier affichage sous 2 s en 4G simulée) ; écarts avec le prototype assemblé relevés.
- [ ] Relecture avec la personne avant la mise en ligne.

## Phase 5 : mise en ligne

### T24. Image Node
`Dockerfile` (Node 24, Debian slim, non root, port 8080), `.dockerignore`.
- [x] `docker build`, puis `docker run` branché sur la base de `compose.yaml`, avec un en-tête `Remote-User` posé à la main : l'application tourne sur le foyer de `foyers.dev.yaml`, et `CAMBUSE_DEV_USER` y est ignoré (production).
- Dépend de : point de contrôle 3. Fichiers : `Dockerfile`, `.dockerignore`, `.github/workflows/docker-build.yml`. **S**. Spec : `specs/deploiement.md`.

### T25. Chart Helm
`deployment` (Recreate, sondes, sécurité, `CAMBUSE_BASE` depuis le secret CNPG), `service`, `ingress` Traefik et ses `Middleware` (effacer `Remote-User`, Authelia), `Cluster` CNPG et `ScheduledBackup`, `configmap-foyers`, NetworkPolicy ; retrait de `backend-*`, `hpa` et des volumes.
- [x] `helm lint` et `helm template` passent ; un changement de `foyers` redémarre le pod.
- [x] Le pod attend que le `Cluster` soit prêt (sonde de disponibilité), sans redémarrer en boucle.
- Dépend de : T24. Fichiers : `helm/cambuse/values.yaml`, `templates/deployment.yaml`, `ingress.yaml`, `middlewares.yaml`, `postgres.yaml`, `configmap-foyers.yaml`. **M**. Spec : `specs/deploiement.md`.

### T26. Mise en ligne sur le NAS (#5) — faite le 12 décembre 2026

https://cambuse.abmania.org, par Flux depuis `aBMania/homelab` (PR #1253 et #1254) ; bibliothèque exportée par `npm run exporter-depart`. Vérifié : redirection vers Authelia, 401 sans session et avec un `Remote-User` forgé, certificat valide, bibliothèque semée, foyer à deux, direct entre appareils.
Values de production hors du dépôt (foyers, déconnexion, stockage d'objets des sauvegardes), ingress Traefik derrière Authelia, vérifications de `specs/deploiement.md`.
- [x] Connexion par Authelia ; un `Remote-User` envoyé par le navigateur n'a aucun effet.
- [ ] Le flux tient 10 minutes ; un redémarrage du pod ne perd rien ; une sauvegarde CNPG existe le lendemain et une restauration a été essayée dans un `Cluster` à part.
- Dépend de : T25. Fichiers : `README.md` (procédures). **S**. Demander d'abord : tout changement sur le NAS. Spec : `specs/deploiement.md`.

### T27. Audit de sécurité (#18) — fait le 12 décembre 2026

Rapport : `docs/audit-securite.md` (1 critique, 2 moyennes, 6 basses, toutes corrigées ; recommandations restantes listées). La production attend la version 1.0.1.
Le périmètre de #18, revu pour la nouvelle architecture : confiance dans `Remote-User` (middlewares Traefik) et NetworkPolicy, accès à la base, isolation des foyers, validation des gestes, en-têtes HTTP et CSP, `npm audit`, image (`trivy`), droits du chart.
- [x] Rapport par criticité ; critiques et hautes corrigées, moyennes documentées.
- Dépend de : T26. Fichiers : `docs/audit-securite.md` et correctifs. **M**.

### T28. Bascule
Retirer `src/`, `veggie-planner-api/`, `maquette-app-courses.jsx`, l'`index.html` et le `vite.config.js` de la racine ; `README.md`, `CLAUDE.md` à jour ; version 1.0.0.
- [ ] Le dépôt ne contient plus que la nouvelle application ; la CI est verte ; tag `v1.0.0` après accord.
- Dépend de : T26. Fichiers : suppression de dossiers, `README.md`, `CLAUDE.md`, `package.json`. **M**. Demander d'abord : les suppressions et le tag. Spec : `specs/deploiement.md`.

### Point de contrôle 4
- [ ] Le foyer d'origine se sert de l'application au quotidien sur le NAS.

## Parallélisme

Après T1 : la phase 3 (T11 à T14) avance en même temps que les phases 1 et 2. T17 à T23 peuvent se partager une fois T16 fait (T18 à T20 suivent T17). Le reste est séquentiel.

## Risques

| Risque | Effet | Parade |
|---|---|---|
| Client et serveur divergent sur un geste | États différents entre appareils | Règles déterministes testées (T5) ; rechargement sur version sautée (T15) |
| Un middleware de Traefik retient le flux SSE | Pas de direct | Ni `buffering` ni `compress` sur la route, vérifié en T26 ; repli : rattrapage au retour au premier plan |
| `Remote-User` usurpable | Accès à un autre foyer | Traefik efface l'en-tête puis Authelia pose le sien, NetworkPolicy, vérification en T26, audit en T27 |
| Deux gestes simultanés du même foyer | Une version perdue, un état faux | Verrou de la ligne du foyer dans chaque transaction, test de concurrence (T6) |
| Tests du serveur dépendants d'une base | Tests lents ou fragiles | Un schéma jetable par fichier, même version majeure en local et en CI (T6) |
| Écarts entre composants React et design system | Interface qui dérive | Test d'équivalence (T11) |
