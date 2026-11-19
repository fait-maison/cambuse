# Product

<!-- impeccable:product-schema 1 -->

> **Veggie Planner** aide un foyer à choisir ses plats de la semaine et à faire ses courses sans rien oublier : on choisit les plats, la liste de courses se fait toute seule. Né pour un foyer végétarien lillois, il s'ouvre à des foyers de proches. L'application est privée et tourne sur le NAS.

Ce document est la seule référence produit de Veggie Planner : à qui il s'adresse, à quoi il sert, ce qu'il doit faire, dans quel cadre et avec quelles contraintes. Il reprend tout l'ancien PRD (`food-planner-prd.md`, janvier à mars 2026, conservé dans l'historique git), mis à jour le 17 novembre 2026. Il ne prend aucune décision visuelle (`DESIGN.md`) ni technique (`architecture.md`).

## Platform

web

## Users

### Le foyer à l'origine du projet (public principal)

Deux personnes d'environ 30 ans, végétariennes, qui travaillent et vivent à Lille, attachées aux produits locaux, de saison et aux circuits courts. Elles utilisent le web et le mobile comme tout le monde.

| Qui | Ce qu'iel veut | Ce qui pèse aujourd'hui |
|---|---|---|
| **Alex** | Varier les repas avec de nouvelles idées, passer moins de temps à organiser les courses, privilégier le local et la saison. | Le manque d'idées (jugé critique), la liste faite à la main, les recettes réussies qu'on oublie, les produits récurrents oubliés qui obligent à repartir faire des courses. |
| **Sam** | Participer au choix des plats, ne pas gaspiller ce qu'on a déjà, s'y retrouver entre les 6 enseignes habituelles. | Les mêmes plats qui reviennent faute de temps pour chercher, les ingrédients achetés pour rien, les courses éparpillées entre plusieurs magasins. |

Iels préparent la semaine ensemble, côte à côte ou chacun·e sur son appareil, et valident la liste avant de partir faire les courses.

### Les foyers de proches

L'application s'ouvre à des proches. Chaque foyer est **indépendant** : ses recettes, ses enseignes, son planning et sa liste. Il démarre à vide. Ces foyers ne sont pas forcément végétariens et vivent en majorité à Lille. Chaque personne a son compte Authelia.

### Qui fait vivre l'application

Une seule personne développe l'application, la maintient et l'héberge sur le NAS. Un membre du foyer d'origine crée les comptes des proches dans Authelia et rattache chaque personne à son foyer, hors de l'application.

### Hors cible

Le grand public : il n'y a pas d'inscription libre, l'application est réservée aux proches.

## Product Purpose

Veggie Planner allège la charge mentale des repas de la semaine : il propose des idées variées, évite d'oublier les recettes qu'on aime, fait la liste de courses et limite le gaspillage.

### Objectif n° 1 : ne plus manquer d'idées

D'après la recherche utilisateur, le manque d'inspiration est le problème n° 1, jugé critique : on répète les mêmes plats faute de temps pour chercher, et on oublie les recettes déjà testées et appréciées. Choisir les plats de la semaine doit devenir facile et varié. Confirmé en novembre 2026.

Écart à garder en tête : l'application actuelle répond surtout aux objectifs secondaires. Les suggestions, qui portent l'objectif n° 1, ne sont pas construites : le Planning propose simplement toutes les recettes de la bibliothèque.

Décidé le 18 novembre 2026, après le benchmark : les suggestions commencent par les recettes du foyer, celles qu'on n'a pas cuisinées depuis longtemps et les favoris oubliés. Elles marchent sans IA, dès qu'un foyer a quelques recettes et un historique ; les idées nouvelles viennent ensuite.

### Objectifs secondaires

- **Gagner du temps sur la liste de courses** : elle se fait toute seule à partir des plats choisis.
- **Ne rien oublier** : les produits récurrents reviennent chaque semaine.
- **Gaspiller moins** : ne pas racheter ce qu'on a déjà, n'acheter que ce qui sert.
- **Faire ses courses dans plusieurs commerces sans s'éparpiller** : la liste se répartit par enseigne.

### Ce qui ferait de la V1 une réussite

- L'application sert chaque semaine, régulièrement.
- 3 nouvelles recettes ou plus par semaine.
- 60 % de temps en moins pour préparer la liste de courses.
- La moitié des recettes appréciées resservies dans le mois.
- 30 % de gaspillage en moins.
- Aucun produit récurrent oublié pendant 4 semaines de suite.
- Un foyer prépare sa semaine à deux, chacun·e sur son appareil, et voit la même chose.

Rien n'est mesuré : l'application n'a pas encore servi.

### Mesure

Prévue en mars 2026, rien n'est en place :

- **Pour commencer** : le nombre de recettes choisies par semaine, de favoris et de produits récurrents. Événements suivis : choisir ou retirer une recette, ajouter une recette à la main, générer la liste, marquer un favori. Pas de tableau de bord ni d'alerte.
- **Plus tard** : les plats les plus préparés, la fréquence d'achat par produit, le temps moyen de planification.

## Positioning

Ce que les applications de recettes et les outils généralistes ne peuvent pas dire à sa place :

- **Planifier et faire les courses, pas cuisiner.** Ce n'est pas une application de recettes : pas d'étapes, pas de quantités. Une recette, c'est un nom et ses ingrédients, juste ce qu'il faut pour choisir la semaine et faire la liste. Aucune des six applis du benchmark ne réduit une recette à si peu.
- **Ses propres recettes d'abord.** La bibliothèque part des plats du foyer et s'enrichit depuis les sites qu'on aime. Pas un catalogue imposé.
- **Né végétarien, adapté à chaque foyer.** Le foyer d'origine est végétarien, ses recettes aussi, souvent des classiques adaptés (« bœuf haché → lentilles vertes »). Les foyers de proches ne le sont pas forcément : les suggestions suivent le régime de chaque foyer.
- **Les commerces de quartier.** Les courses se font dans plusieurs enseignes (un maraîcher, un primeur, une épicerie asiatique, des magasins bio), pas dans un seul supermarché, à Lille pour la plupart des foyers. La liste se lit d'abord par enseigne. Dans le benchmark, les autres applis rangent par rayon ; seul AnyList rattache un article à un magasin, et en payant.
- **Privé, entre proches.** Hébergé sur le NAS, ouvert à des foyers de proches qui ont un compte Authelia. Pas un service public.

### Face aux autres outils

D'après le benchmark du 17 novembre 2026 (`benchmark/`, fiches App Store France des éditeurs). Mealime et Yummly, cités par l'ancien PRD, n'apparaissent pas dans la recherche de l'App Store français ni américain.

| Outils | Leurs forces | Ce qui leur manque |
|---|---|---|
| Jow, Samsung Food | Des idées chaque semaine, un grand catalogue, le panier rempli tout seul. | Un catalogue imposé, la recette complète au centre, le drive ou la livraison des grandes enseignes. |
| AnyList, Paprika 4, Menu de la Semaine | Ses propres recettes, la liste générée, le partage. | Un calendrier jour par jour, la recette complète (étapes, portions, nutrition), la synchro ou les magasins réservés à l'abonnement. |
| Bring! | La liste partagée en temps réel, des vignettes dessinées au lieu de photos. | Pas de planning ni de bibliothèque de recettes à soi. |
| Notion, Trello (modèles de listes de courses) | Souplesse, personnalisation totale. | Tout est à configurer à la main : pas de liste générée, pas de suggestions. |

## Operating Context

### Trois moments, chaque semaine

- **Préparer la semaine** : en début de semaine, sur ordinateur ou sur téléphone, côte à côte sur un même écran ou chacun·e sur son appareil. On choisit 7 à 10 plats et on vérifie la liste.
- **Faire les courses** : une fois par semaine, sur ordinateur ou sur téléphone, ensemble ou chacun·e de son côté, dans plusieurs enseignes. En magasin, on coche au fur et à mesure ; ce que l'un·e coche, l'autre le voit, idéalement en direct.
- **Cuisiner** : chaque jour, on choisit quoi manger parmi les plats prévus pour la semaine ; aucun plat n'est attribué à un jour à l'avance. En cuisine, l'application sert à retrouver ces plats et à ajouter une recette qu'on vient d'inventer. Elle ne guide pas la cuisine.

Au premier usage, un foyer démarre à vide : il saisit ou importe ses premières recettes et ses enseignes avant sa première liste.

L'ordinateur et le téléphone comptent **autant** l'un que l'autre. L'ancien PRD prévoyait « desktop-first, côte à côte sur le même appareil » : c'est dépassé.

### Parcours

**1. Préparer la semaine**

1. En début de semaine, on ouvre l'application.
2. On parcourt les suggestions de recettes ; on peut passer à ses favoris ou aux recettes des semaines passées.
3. On choisit les recettes qui tentent, 7 à 10 plats. Chacune rejoint « Cette semaine » et apparaît comme choisie.
4. On peut ajouter une recette à la main : nom et ingrédients.
5. On relit « Cette semaine » et on peut retirer un plat.
6. On génère la liste de courses. On peut toujours revenir modifier son choix.

**2. Faire les courses**

1. Une fois la liste générée, on arrive sur la liste de courses.
2. Les ingrédients y sont dédoublonnés, les produits récurrents cochés par défaut.
3. On ajoute des articles à la main.
4. On ajuste les produits récurrents (cocher, décocher).
5. En magasin, on coche les articles au fur et à mesure ; le compteur se met à jour.
6. Les articles sont répartis par enseigne pour optimiser le parcours ; on ajuste la répartition au glisser-déposer.

**3. Ajouter une recette**

1. Dans la bibliothèque, on ajoute une recette, y compris en cuisine quand on vient d'en inventer une.
2. On saisit son nom et ses ingrédients (un par ligne ou séparés par des virgules), ou on l'importe depuis une URL.
3. On valide : la recette rejoint la bibliothèque et pourra être proposée les semaines suivantes.
4. On peut la marquer en favori.

## Capabilities and Constraints

### Ce qui ne bouge pas

- L'**authentification par Authelia**, déjà en place : pas de comptes propres à l'application.
- L'**hébergement sur le NAS**.

Tout le reste peut être repensé : structure, navigation, identité visuelle, technique.

### Fonctions

État constaté dans le code et le backlog GitHub le 17 novembre 2026. Priorités MoSCoW : **Must** indispensable, **Should** important mais contournable, **Could** optionnel, **Won't** hors de cette version. « [à fixer] » : priorité à décider au zoning (étape 7).

Navigation actuelle : Planning, Recettes, Courses, Enseignes, Historique.

| Fonction | Besoin | Priorité | Critères d'acceptation | Dépend de | État |
|---|---|---|---|---|---|
| **Planning des repas** | Choisir facilement ses plats de la semaine, pour gagner du temps. | Must | Liste simple de 7 à 10 plats, sans calendrier ni jour attribué ; ajout et retrait de plats ; sauvegarde automatique. | Bibliothèque | Fait |
| **Suggestions de recettes** | Recevoir des idées de recettes, pour varier ses repas. | Must | D'abord les recettes du foyer qu'on n'a pas cuisinées depuis longtemps et les favoris oubliés, sans IA ; ensuite des idées nouvelles, adaptées au régime du foyer ; au moins 10 suggestions ; favori possible. | Bibliothèque, historique | À faire : le Planning propose toute la bibliothèque |
| **Bibliothèque de recettes** | Retrouver facilement ses recettes préférées. | Must | Une recette se résume à son nom et ses ingrédients ; sauvegarde persistante ; recherche par nom ou par ingrédient ; favoris ; suppression. | — | Fait, avec la modification des ingrédients |
| **Ajout manuel de recettes** | Ajouter ses propres recettes. | Must | Formulaire nom et ingrédients ; saisie validée ; ajout à la bibliothèque. | Bibliothèque | Fait |
| **Liste de courses générée** | Obtenir sa liste de courses automatiquement. | Must | Ingrédients de tous les plats choisis ; dédoublonnés ; une liste consolidée. | Planning | Fait, triée par ordre alphabétique |
| **Produits récurrents** | Ne jamais oublier ses produits de chaque semaine. | Must | Liste modifiable ; cochés par défaut ; activation ou désactivation ponctuelle. | Liste de courses | Fait |
| **Ajout manuel d'articles** | Ajouter des articles hors recettes. | Must | Champ d'ajout rapide ; ajout à la liste existante. | Liste de courses | Fait |
| **Cases à cocher** | Cocher ses articles au fil des achats. | Must | Une case par article ; compteur des articles cochés ; état sauvegardé. | Liste de courses | Fait |
| **Foyers et comptes** | Ouvrir l'application à des foyers de proches, et préparer la semaine depuis plusieurs appareils. | [à fixer] | Un compte Authelia par personne, rattaché à un foyer hors de l'application ; foyers indépendants (recettes, enseignes, planning, liste) qui démarrent à vide ; tout est commun dans un foyer ; mises à jour en direct entre appareils, idéalement. | — | À faire (#5) |
| **Import depuis une URL** | Importer facilement des recettes depuis ses sites préférés. | Should | Champ URL ; nom et ingrédients extraits ; Pick Up Limes et Rainbow Plant Life au moins ; ajout à la bibliothèque. | Bibliothèque, backend | Fait pour tous les sites que reconnaît le backend ; ingrédients sans quantités (#15) et traduits (#16) à faire |
| **Répartition par enseigne** | Organiser ses courses par magasin, pour optimiser ses déplacements. | Should | En magasin, la liste se lit d'abord par enseigne ; répartition automatique selon les produits rattachés à chaque enseigne ; ajustement au glisser-déposer ; enseignes du foyer modifiables. | Liste de courses, gestion des enseignes | Fait (#11) |
| **Gestion des enseignes** | Personnaliser ses enseignes selon ses habitudes. | Should | Ajout, modification, suppression ; ordre de priorité ; spécialités par enseigne. | — | Fait (#11), sans ordre de priorité |
| **Plats et desserts** | Distinguer les plats des desserts dans le planning et la bibliothèque. | [à fixer] | Un type par recette ; bibliothèque séparée ou filtrée ; suggestions triées par type ; données existantes compatibles. | Bibliothèque | À faire (#2) |
| **Garde-manger** | Ne pas racheter ce qu'on a déjà. | Could | Section dédiée ; suggestions de recettes qui utilisent ces ingrédients ; ingrédients exclus de la liste. | Suggestions, liste de courses | En partie : exclusion faite (#12), suggestions à faire |
| **Historique des semaines** | Revoir et reprendre ses anciennes semaines. | Could | Liste des semaines passées ; reprise rapide d'une semaine ; recettes les plus utilisées ; chaque recette garde la trace des semaines où elle a été cuisinée. | Stockage | En partie : archiver et reprendre (#14 ouverte) ; statistiques à faire |
| **Export PDF** | Emporter sa liste en magasin. | Could | PDF organisé par enseigne ; adapté à l'impression et au téléphone. | Répartition par enseigne | À faire |

### Cas limites

- **Moins de 7 plats** : un message suggère d'en ajouter, sans bloquer. Pas encore dans l'application.
- **Plus de 10 plats** : un message informe, sans bloquer. Pas encore dans l'application.
- **Supprimer une recette** : confirmation avant la suppression définitive. Fait.
- **Import qui échoue** (site non reconnu) : message d'erreur clair, et l'ajout à la main reste possible. Fait.

### Phases

- **MVP (v1.0), livré en mars 2026** : planning libre, recettes de départ, bibliothèque avec favoris, recherche et suppression, ajout manuel, liste générée et dédoublonnée, produits récurrents, cases à cocher et ajout d'articles, tout sauvegardé dans le navigateur. Critères : utilisable chaque semaine, gain de temps ressenti, repas plus variés. Jamais utilisé à ce jour.
- **Phase 2 (v1.1), gagner du temps** : enseignes, répartition automatique et glisser-déposer faits. Suggestions de produits récurrents d'après l'historique et leur fréquence : à faire.
- **Phase 3 (v1.2), gaspiller moins** : garde-manger fait ; historique en cours ; suggestions d'après le garde-manger et statistiques à faire.
- **Phase 4 (v2.0), enrichir** : import depuis une URL fait. À faire : vraies suggestions par IA, export PDF, indicateurs de modification en cours quand plusieurs personnes travaillent ensemble, mesures avancées.
- **Refonte, ouverte en novembre 2026** : design (#3), téléphone (#4), foyers et comptes (#5), logo (#6). Elle suit `methode-design-site-lila.md`.
- **Plus tard, sans phase fixée** : consulter les recettes des autres foyers et les ajouter à sa bibliothèque.

### Exigences transverses

- **Appareils** : ordinateur et téléphone, à égalité (#4). Tablette : non précisé.
- **Navigateurs** : Chrome, Firefox, Safari, Edge, dernières versions stables.
- **Authentification** : Authelia. Pas de système propre à l'application.
- **Accès** : une personne n'accède qu'aux données de son foyer (plus tard, elle pourra consulter les recettes des autres foyers).
- **Données partagées** : tout est commun dans un foyer et identique sur tous ses appareils, idéalement en direct. Conséquences techniques dans `architecture.md`.
- **Performance** : affichage initial en moins de 2 secondes ; interactions (ajout, retrait, cochage) en moins de 500 ms.
- **Charge** : quelques foyers de proches, chacun utilisé par plusieurs personnes en même temps.
- **Langue** : français. Les ingrédients importés de sites anglophones doivent être traduits (#16).
- **Réseau** : la connexion est supposée disponible, y compris en magasin.

### Données de départ

- **Un nouveau foyer démarre à vide** : ni recettes, ni enseignes, ni rattachement des produits aux enseignes, qui se construit au fil de l'eau. Il ajoute ses recettes à la main ou les importe depuis une URL.
- **Le foyer d'origine** a déjà ses données : 26 recettes, dont 18 adaptées en végétarien (`recettes-import.csv`, chargées aujourd'hui depuis `src/data/demoData.js`) ; 6 enseignes (Maraîcher Wazemmes, Parents Primeurs, Asie Nord, Day by day, Naturalia/Biocoop, O'Tera) ; 4 produits récurrents (yaourts nature, œufs bio, pain au levain, lait d'avoine).

### Hors périmètre

- **Les recettes de cuisine** : pas d'étapes, de quantités ni de pas-à-pas. Veggie Planner planifie les repas et gère les courses ; ce n'est pas une application de recettes, et la vue d'une recette reste très simple.
- **Les photos** : aucune photo ni image à fournir ou à gérer, ni par recette ni par ingrédient. L'application doit rester agréable à regarder sans (voir `DESIGN.md`).
- **La gestion des comptes** : la création des comptes dans Authelia et le rattachement de chaque personne à son foyer se font hors de l'application, par un membre du foyer d'origine.
- **La saisonnalité** : l'application ne porte pas de calendrier des produits de saison.
- **Le fonctionnement sans connexion** : pas nécessaire.

### Vocabulaire

- **Foyer** : les personnes qui partagent recettes, enseignes, planning et liste. Chaque foyer est indépendant des autres.
- **Foyer d'origine** : le foyer pour qui l'application est née.
- **Cette semaine** : les plats choisis pour la semaine, sans jour attribué : on y pioche au jour le jour. L'application actuelle l'appelle « Ma liste » (renommé le 19 novembre 2026, pour ne pas avoir deux listes).
- **Liste de courses** : les articles à acheter, générés depuis les plats de la semaine.
- **Produits récurrents** : les articles achetés chaque semaine (yaourts, œufs, pain…), cochés par défaut.
- **Garde-manger** : les ingrédients déjà à la maison, exclus de la liste de courses. L'ancien PRD parlait d'inventaire « Ce que j'ai déjà ».
- **Enseigne** : un magasin ou commerce habituel.
- **Répartition par enseigne** : le rattachement d'un article à son magasin (par exemple, gingembre → Asie Nord).

### Hypothèses

- Les foyers accepteront de saisir leurs premières recettes à la main avant d'avoir des suggestions. À vérifier à l'usage, d'autant qu'un nouveau foyer démarre à vide.
- Les 6 enseignes du foyer d'origine couvrent 90 % de ses besoins et changeront rarement.

### Écarté

- **Une source de protéines obligatoire pour chaque recette** : retirée de l'interface le 9 mars 2026, puis des exigences le 17 novembre 2026.
- **Un seul appareil, côte à côte, suffit au foyer** (ancienne hypothèse) : invalidée en novembre 2026. La semaine se prépare aussi chacun·e sur son appareil.
- **Attribuer chaque plat à un jour de la semaine** : écarté le 17 novembre 2026, au moodboard. Le foyer fait ses courses une fois par semaine, puis choisit chaque jour parmi les plats prévus.

### Questions ouvertes

1. **Le périmètre de la V1 refondue** : quelles fonctions en font partie, et avec quelle priorité pour celles marquées [à fixer] ? À trancher au zoning (étape 7).
2. **Les plats déjà cuisinés** : il est décidé (18 novembre 2026) que chaque recette garde la trace des semaines où elle a été cuisinée, pour l'historique et pour ne pas oublier les recettes appréciées. Reste à savoir comment on sait qu'un plat a été cuisiné : on le marque dans « Cette semaine » au fil des jours, ou tous les plats d'une semaine archivée comptent comme cuisinés ?

## Brand Commitments

- **Nom** : Veggie Planner.
- **Organisation** : Fait maison (`fait-maison` sur GitHub).
- **Logo** : à venir (#6). L'identité sera retravaillée en parallèle du design et en dépendra.
- **Ton** : écrit dans `DESIGN.md` (section Ton éditorial) le 18 novembre 2026 et précisé le 19 : très peu de texte, des libellés à l'infinitif et des messages au présent impersonnel, sans tutoiement ni vouvoiement. Acquis : l'écriture inclusive, au point médian.

## Evidence on Hand

| Source | Ce qu'elle apporte |
|---|---|
| Recherche utilisateur (janvier 2026, résumée dans l'ancien PRD) | 1. Le manque d'inspiration est le problème n° 1, critique. 2. Organiser la liste à la main est long et répétitif. 3. Oublier les recettes testées et appréciées est une frustration récurrente. 4. La contrainte de protéines comptait alors ; elle a été retirée des exigences depuis. |
| Conversation avec Claude (janvier 2026) | Les cas limites ci-dessus, l'historique (fait depuis) et deux idées non retenues à ce jour : des tags (saison, temps de préparation) pour filtrer, des suggestions d'après les favoris. Ses recommandations de design sont dans `DESIGN.md`. |
| `recettes-import.csv` | Les 26 recettes du foyer d'origine, avec leurs adaptations végétariennes. |
| Backlog GitHub `fait-maison/veggie-planner` | Ce qui est fait (#7 à #13) et ce qui est demandé (#2 à #6, #14 à #18). |
| L'application actuelle | Les fonctions qui existent et leurs mots (Ma liste, récurrents, garde-manger, enseignes). |
| `maquette-app-courses.jsx` | La maquette de janvier 2026 dont vient l'interface actuelle. |
| Benchmark (17 novembre 2026, planche claude.ai, source dans `benchmark/`) | Six applis comparées d'après leurs fiches App Store France : Jow, Samsung Food, AnyList, Paprika 4, Menu de la Semaine, Bring!. Quatre pistes retenues le 18 novembre 2026 : des suggestions qui commencent par les recettes du foyer (AnyList « Make It Again »), une fiche recette minimale (aucune autre ne le fait), la liste par enseigne d'abord, pas de photos (seule Bring! s'en passe, avec des vignettes dessinées). |
| Moodboard (novembre 2026, planche claude.ai) | Trois principes posés en triant les références : ce n'est pas une application de recettes (la vue recette reste très simple), aucune photo à gérer, aucun plat attribué à un jour. La trace des semaines où un plat a été cuisiné en découle. Les goûts visuels relevés sont dans `DESIGN.md`. |

À ne pas inventer :

- **Aucune donnée d'usage** : l'application n'a pas encore servi.
- **Aucun retour des foyers de proches.**
- **Aucun logo ni identité** pour l'instant.
- **Aucune photo de recette.**

## Product Principles

Tirés de l'ancien PRD et des réponses de novembre 2026 ; validés le 17 novembre 2026. Le sixième vient du tri du moodboard, le même jour.

1. **Varier sans repartir de zéro.** Les idées nouvelles se mêlent aux plats qu'on aime déjà et qu'on avait oubliés.
2. **Rien à ressaisir.** Choisir ses plats suffit : la liste se fait, se dédoublonne, retire ce qu'on a déjà et ajoute les récurrents.
3. **À plusieurs, sur n'importe quel appareil.** Une semaine se prépare côte à côte ou chacun·e de son côté, et tout le foyer voit la même chose, en direct si possible.
4. **Utilisable sur le moment.** En magasin, la liste se lit et se coche vite ; en cuisine, on retrouve ce qui était prévu et on ajoute vite une recette qu'on vient d'inventer.
5. **Suggérer, jamais bloquer.** L'application conseille (moins de 7 plats, plus de 10) sans rien interdire.
6. **Une réserve, pas un calendrier.** Les plats de la semaine ne sont rattachés à aucun jour : on fait les courses une fois, puis on choisit chaque jour parmi ce qui a été prévu.

## Accessibility & Inclusion

- **WCAG 2.1 AA** visé.
- Navigation au clavier ; contraste suffisant entre texte et fond ; libellés ARIA sur les éléments interactifs ; texte de taille lisible.
- **Écriture inclusive**, au point médian.
