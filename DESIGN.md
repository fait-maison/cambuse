---
name: Veggie Planner
description: La boîte à fiches de la cuisine, pour choisir les plats de la semaine et faire les courses.
---

<!-- SEED: established with the user before implementation; re-run /impeccable document once there's code to capture the actual tokens and components. -->

# Veggie Planner : règles visuelles et éditoriales

> Les guidelines de l'étape 5 (`methode-design-site-lila.md`), rédigées à partir de `PRODUCT.md`, du benchmark, du moodboard et de la planche des pistes. **Aucune valeur exacte** (couleur, police, mesure) : elles viendront à l'étape 6, en comparant sur l'application elle-même, puis au design system (étape 10). Les marques entre crochets renvoient aux étapes suivantes.

---

## Overview

**Fil conducteur : « La boîte à fiches »**

Veggie Planner est la boîte à fiches de la cuisine. Chaque recette est une fiche : un nom et ses ingrédients, sans place pour plus. La boîte range la bibliothèque. Chaque semaine, on sort 7 à 10 fiches et on les pose sur la table ; chaque soir, on y pioche. La liste de courses s'écrit d'après elles, sur un bloc qu'on emporte en magasin. Quand un plat est cuisiné, sa fiche reçoit un tampon daté et retourne dans la boîte.

Le papier est le support, la couleur est de l'encre posée dessus. Le texte est imprimé à l'encre, les recettes portent une tache d'encre, l'ambiance vient d'encres de risographie qui se superposent, avec du grain et des bords flous. La main se voit dans les gestes (surligner, barrer, tamponner), jamais dans une police manuscrite.

C'est un outil qu'on utilise chaque semaine, souvent d'une main, en magasin ou en cuisine. On doit savoir où est tout avant de remarquer le monde. Le fil conducteur apporte la typographie, la couleur, la densité et quelques gestes signature ; il ne fournit ni la navigation ni les contrôles, qui restent ceux qu'on connaît.

**Caractéristiques clés :**

- **Clair** : un papier clair. Un mode sombre, tiré de la palette claire, viendra avec le design system (étape 10).
- **Flou pour l'ambiance, aplat doux pour les objets** : les halos et taches d'ambiance sont flous et granuleux ; les fiches, onglets et cases restent nets.
- **Une pastille par recette** : une tache d'encre calculée à partir des ingrédients. Aucune photo.
- **Rangé dans la boîte, posé sur la table** : la bibliothèque suit l'ordre alphabétique ; la semaine n'a ni jours ni ordre.
- **Une seule famille de caractères**, une grotesque expressive : grasse et étroite pour les titres, plus sage pour le texte.
- **Le texte à l'encre de couleur**, jamais en noir ni en gris.
- **Rond** : coins très arrondis, pastilles rondes, boutons en pilule.
- **Les gestes signature** : l'onglet, le tampon daté, le surligneur, le trait qui barre.

### Mouvement

Le mouvement vient des gestes du fil conducteur, un seul par action : une fiche qui sort de la boîte ou y retourne, un tampon qui se pose, un trait qui barre un article. Il est bref, part d'un état déjà visible et se coupe quand l'appareil demande moins d'animations. Aucune animation d'entrée répétée sur chaque bloc.

## Colors

Un papier clair et des encres de risographie : une encre foncée pour le texte, des encres chaudes pour l'ambiance, relevées de bleu et de vert dans les pastilles. Les valeurs viendront à l'étape 6 ; le point de départ est la recette ouverte de la troisième piste (voir Annexes).

### Encre (primary)

- **Encre** : une encre foncée de couleur (du bleu dans la piste 3), pas du noir. Elle sert au texte, aux icônes, aux traits des fiches et des cases, au bouton principal plein. **[étape 6]**
- **Encre pâle** : la même encre, éclaircie, pour le texte secondaire (nombre d'ingrédients, dernière semaine cuisinée, compteurs). Jamais un gris neutre. **[étape 6]**

### Encres d'ambiance (secondary)

- **Encres chaudes** : trois ou quatre encres (orange, jaune, rose, rouge dans la piste 3) pour les halos flous derrière l'en-tête et derrière une fiche ouverte. Elles se superposent comme à l'impression, avec du grain. Jamais derrière du texte courant. **[étape 6]**
- **Encres des pastilles** : les encres chaudes, plus un bleu et un vert. Chaque pastille en combine deux. **[étape 6]**

### Encres de marque (tertiary)

- **Tampon** : une seule encre pour tous les tampons (rouge dans la piste 3). Elle ne sert à rien d'autre. **[étape 6]**
- **Surligneur** : un jaune translucide qui marque les produits récurrents dans la liste de courses. **[étape 6]**
- **Intercalaires et onglets** : des teintes pâles tirées des encres, en aplat doux, pour les lettres de la boîte et les enseignes. Elles distinguent sans coder : la teinte d'un onglet n'a pas de sens en soi, mais une enseigne garde la sienne d'une semaine à l'autre. **[étape 6]**

### Papier (neutral)

- **Table** : le fond des écrans, un papier clair à peine soutenu. Blanc cassé neutre, ni crème ni beige. **[étape 6]**
- **Fiche** : le papier le plus clair, pour les fiches, le bloc de courses et les champs. Table et fiche ne se distinguent que par la clarté. **[étape 6]**
- **Filets** : l'encre très diluée, pour les lignes d'une fiche et les séparations. **[étape 6]**

### États

L'erreur, l'avertissement et la confirmation ont leurs couleurs propres, distinctes du tampon et des encres d'ambiance, et ne s'expriment jamais par la couleur seule. **[étape 6]**

**La règle de l'encre.** Le texte est imprimé à l'encre : jamais noir pur, jamais gris neutre. Le texte secondaire est la même encre, éclaircie.

**La règle du flou.** La couleur qui fait l'atmosphère a des bords flous et du grain. Un aplat de couleur vive ne sert jamais de fond ; les aplats restent doux et réservés aux objets qu'on manipule.

**La règle des trois encres.** Hors pastilles, un écran n'imprime pas plus de trois encres d'ambiance à la fois, comme un tirage en risographie. Les pastilles restent petites pour que la bibliothèque ne devienne pas un nuancier.

## Typography

**Police de titre :** une grotesque expressive, variable en largeur et en graisse, employée grasse, étroite et serrée. **[étape 6 ; point de départ : la police de la recette ouverte de la piste 3]**
**Police de texte :** la même famille, en graisse normale et en largeur pleine. **[étape 6]**
**Pas de troisième police.** Ni machine à écrire, ni manuscrite, ni chasse fixe.

**Caractère :** une seule voix imprimée, franche et chaleureuse, qui change de graisse et de largeur plutôt que de famille. Les titres ont la présence d'une affiche, le texte reste un outil.

### Hiérarchie

- **Titre d'écran** : gras, étroit, serré ; le nom de l'écran (Recettes, Cette semaine, Liste de courses). Un seul par écran. **[valeurs : étape 10]**
- **Nom de la recette ouverte** : le même registre que le titre d'écran, sur la fiche ouverte. **[étape 10]**
- **Nom de recette en liste** : gras, plus petit, sur deux lignes au plus. **[étape 10]**
- **Texte** : ingrédients, articles, messages. En magasin, les articles se lisent à bout de bras : ils sont plus grands que le texte courant. **[étape 10]**
- **Étiquette** : compteurs, en-têtes de section, mention « chaque semaine ». Petite, souvent en capitales espacées. **[étape 10]**
- **Lettrage de tampon** : capitales espacées pour « Semaine du », date en plus grand. **[étape 10]**

**La règle du décalage.** Le décalage d'encre (une seconde encre légèrement décalée sous les lettres, comme une impression mal repérée) est réservé aux grands titres : titre d'écran et nom de la recette ouverte. Jamais sur le texte courant, un bouton ou une étiquette. L'encre et l'écart se règlent à l'étape 6.

**La règle de la main.** La main se voit dans les gestes (surligner, barrer, tamponner), pas dans une police manuscrite ni dans une machine à écrire.

**Chiffres et signes.** Chiffres tabulaires pour les compteurs (« 4 sur 47 »). La police retenue doit dessiner proprement le point médian de l'écriture inclusive, les ligatures « œ » et les capitales accentuées.

## Layout

Un outil d'abord : la navigation, les contrôles et l'organisation des écrans restent standard. La navigation et le découpage des pages se décident au zoning (étape 7) ; le fil conducteur impose seulement ce qui suit.

- **Deux lieux.** La boîte, rangée : la bibliothèque par ordre alphabétique, avec un intercalaire par lettre et, au téléphone, un index A–Z sur le bord. La table, posée : les plats de la semaine sans jours, sans ordre et sans grille de calendrier. **[forme exacte de la table : zoning et wireframes]**
- **Une fiche tient sur un écran.** La recette ouverte est une seule fiche : pastille, nom, ingrédients, tampons. Ni onglets, ni sections repliées, ni étapes. Avec 10 à 15 ingrédients, elle tient sur un écran de téléphone.
- **Les courses se lisent par enseigne.** Au téléphone, une enseigne à la fois, choisie par des onglets ; à l'ordinateur, toutes les enseignes côte à côte, et on glisse un article d'une enseigne à l'autre.
- **D'une main en magasin.** Les cases à cocher sont grandes, l'action principale est à portée de pouce, en bas de l'écran.
- **Le téléphone et l'ordinateur comptent autant.** Mêmes lieux, mêmes noms, mêmes gestes. À l'ordinateur, la fiche s'ouvre à côté de la boîte sans la quitter.
- **L'ambiance reste en marge.** Les halos se posent derrière l'en-tête et derrière la fiche ouverte, jamais derrière une liste qu'on parcourt.
- **Rythme.** Serré à l'intérieur d'un groupe (les lignes d'une fiche, les articles d'une enseigne), large entre les groupes. **[espacements : étape 10]**

## Elevation & Depth

Des feuilles de papier posées sur une table. La profondeur suit trois couches : la table, les fiches posées, la fiche ouverte qu'on vient de soulever. Les ombres sont courtes et douces, avec un léger décalage vers le bas, comme du papier sur un plan de travail.

**La règle du papier posé.** Seuls les objets de papier (fiche, rangée de fiche, bloc de courses) ont une ombre. Les boutons, les champs, les onglets et les pastilles n'en ont pas.

**La règle de la feuille levée.** Une ombre plus marquée n'appartient qu'à ce qu'on tient en main : la fiche ouverte, une feuille qui glisse par-dessus l'écran, un article qu'on déplace.

Le halo d'encre n'est pas une ombre : c'est de la couleur posée sur la table, sans effet de relief. Ni verre dépoli, ni ombre dure décalée, ni lueur colorée autour des objets. **[valeurs des ombres : étape 10]**

## Shapes

- **Fiches et bloc** : des rectangles aux coins très arrondis. Une fiche reste une fiche : pas de coins cornés, pas de bord dentelé, pas de texture de carton.
- **Onglets** : la forme de l'intercalaire, coins arrondis en haut, posé sur la fiche ou le bloc qu'il désigne. La même forme sert aux lettres de la boîte et aux enseignes.
- **Boutons** : en pilule. Les boutons à icône seule sont ronds.
- **Pastilles** : rondes, aux bords flous et granuleux.
- **Cases à cocher** : carrées aux coins arrondis, à trait épais.
- **Tampons** : rectangulaires, comme dans la piste 1, avec un cadre à l'encre du tampon. Légèrement penchés, chacun d'un angle différent ; ce sont les seuls objets penchés.
- **Lignes** : les ingrédients d'une fiche et les articles du bloc reposent sur des filets fins, comme un papier ligné. Le filet sous le nom de la recette est plus marqué.

**[rayons exacts : étape 10]**

## Components

Les noms sont provisoires : ils seront fixés aux wireframes (étape 8), puis gardés dans `DESIGN.md`, le design system et le code.

### Fiche (la recette ouverte)

Le cœur de l'application. Pastille en haut, favori, nom de la recette, filet d'en-tête, ingrédients sur des lignes, puis « Cuisinée » et ses tampons datés. Actions : ajouter à la semaine (ou retirer), modifier, supprimer (avec une confirmation dans la page). La saisie d'une recette se fait sur une fiche vierge : un nom, puis un ingrédient par ligne.

### Rangée de fiche (dans la boîte)

Pastille, nom, puis une ligne d'encre pâle : nombre d'ingrédients et dernière semaine cuisinée. Favori et état « cette semaine » (en tampon) visibles d'un coup d'œil. Une action pour ajouter à la semaine, à portée de pouce.

### Intercalaire et onglet

Une lettre de la boîte, ou une enseigne dans les courses, avec son nombre d'articles. L'onglet actif prend le papier de la fiche ou du bloc qu'il ouvre.

### Pastille (tache d'encre)

Une tache de deux encres, floue et granuleuse, calculée à partir des ingrédients de la recette : la même partout et sur tous les appareils. Elle change quand les ingrédients changent, pas quand la recette est renommée. Deux tailles : en liste et sur la fiche ouverte. Elle n'est jamais remplacée par une photo, une illustration ou un emoji. **[calcul à définir au design system, y compris pour deux recettes aux ingrédients très proches]**

### Tampon daté

Une semaine où le plat a été cuisiné : « Semaine du 9 novembre ». Rectangulaire, encre du tampon, capitales espacées, légèrement penché, avec le grain d'un tampon encreur. Le même tampon marque l'état « cette semaine » d'une recette posée sur la table. Il se pose avec un petit mouvement, une seule fois.

### Bloc de courses et ligne d'article

Le bloc d'une enseigne : son nom, le nombre d'articles pris, les lignes d'articles, puis une ligne pour ajouter un article. Une ligne d'article : case à cocher, nom, mention « chaque semaine » au surligneur pour un produit récurrent. Un article pris est coché et barré d'un trait d'encre ; il reste à sa place. À l'ordinateur, une poignée permet de le glisser vers une autre enseigne. Un bloc « À répartir », en pointillés, recueille les articles sans enseigne. Les ingrédients retirés grâce au garde-manger sont signalés en bas de la liste, en encre pâle.

### Boutons

- **Principal** : plein, à l'encre, en pilule. Un seul par écran (ajouter à la semaine, ajouter une recette).
- **Secondaire** : contour à l'encre, sur papier.
- **Icône seule** : rond, avec un libellé accessible.
- **États** : survol, appui, focus visible par un anneau d'encre, désactivé, en cours. **[valeurs : étape 10]**

### Champs

Recherche, ajout rapide d'un article, adresse d'une recette à importer, saisie d'une recette. Papier de la fiche, contour à l'encre, coins arrondis. Le message d'erreur s'écrit sous le champ et dit quoi faire.

### Navigation

Standard pour chaque appareil, décidée au zoning (étape 7). L'entrée active prend l'encre et une graisse plus forte. Icônes dessinées au trait, d'une seule épaisseur, aux extrémités arrondies ; jamais d'emoji (l'application actuelle utilise ❤️ pour les favoris).

### Halo d'encre

Deux ou trois encres d'ambiance, floues, superposées, avec du grain, derrière l'en-tête d'un écran ou la fiche ouverte. Les couleurs du halo d'une fiche viennent de sa pastille.

### États communs

Vide (un foyer qui démarre : la boîte vide mène à la première recette et à l'import d'une adresse), chargement, erreur (import qui échoue), confirmation brève après une action. **[forme exacte : wireframes]**

## Ton éditorial

**Très peu de texte.** L'interface parle par ses libellés, ses compteurs et ses gestes (tampon, surligneur, trait qui barre). Pas de phrase d'accueil, pas d'explication de l'écran, pas de commentaire sur ce que la personne vient de faire. Ce qui reste écrit est simple, concret et bref : pas de jargon, pas de ton publicitaire, pas de point d'exclamation, pas d'emoji.

### Ce qui s'écrit

- **Libellés** (boutons, onglets, navigation) : un verbe à l'infinitif ou un nom court. « Ajouter à la semaine », « Importer une recette », « Liste de courses ».
- **Messages** (erreurs, écrans vides, confirmations quand elles sont nécessaires) : au présent impersonnel, une phrase courte qui dit ce qui s'est passé, puis ce qu'on peut faire. « Ce site n'est pas reconnu. La recette peut être saisie à la main. » Un écran vide tient en une ligne et une action.
- **Indications** (compteurs, suggestions) : un chiffre ou quelques mots, pas une phrase. « 5 plats », « 4 sur 47 », « Pas cuisinée depuis 9 semaines ». On propose, on n'interdit jamais (principe produit n° 5).

### Sans interpeller

Ni tutoiement ni vouvoiement : les libellés sont à l'infinitif, les messages au présent impersonnel. L'application actuelle vouvoie ; ses textes seront réécrits.

### Vocabulaire unique

Un mot par chose, le même partout (écrans, `DESIGN.md`, code). Les noms viennent du vocabulaire de `PRODUCT.md` ; la métaphore de la boîte à fiches reste dans le visuel et n'entre pas dans les libellés.

| On écrit | On n'écrit pas |
|---|---|
| recette (dans la bibliothèque), plat (une recette choisie pour la semaine) | fiche, boîte (la métaphore reste visuelle) |
| la semaine ; « Cette semaine » pour les plats choisis | Ma liste (le nom actuel), le menu, le planning |
| liste de courses, courses (les articles à acheter) | panier, bon de commande |
| produit récurrent, « chaque semaine » | habituel, favori (réservé aux recettes) |
| garde-manger | stock, inventaire, « ce que j'ai déjà » |
| enseigne | magasin, boutique (sauf dans une phrase) |
| cuisinée | faite, servie |
| favorite | coup de cœur |

### Phrases et formats

- **Dates** : par semaine, comme on fait les courses. « Semaine du 9 novembre » ; abrégé sur un tampon : « Sem. du 9 nov. ». Jamais de jour de la semaine attaché à un plat.
- **Nombres** : en chiffres. « 10 ingrédients », « 4 sur 47 ».
- **Écriture inclusive** : au point médian quand il faut (« chacun·e »), et des tournures épicènes quand c'est possible (« les personnes du foyer »).

## Do's and Don'ts

### Do:

- **Do** réduire une recette à son nom, ses ingrédients et ses tampons datés.
- **Do** calculer une pastille tache d'encre par recette à partir de ses ingrédients, la même partout.
- **Do** imprimer le texte à l'encre de couleur, l'encre pâle pour le secondaire (la règle de l'encre).
- **Do** garder la couleur d'ambiance floue et granuleuse, derrière l'en-tête et la fiche ouverte seulement (la règle du flou).
- **Do** montrer chaque état par un geste et une forme, pas par la couleur seule : case cochée et trait pour un article pris, tampon pour un plat cuisiné, surligneur pour un produit récurrent.
- **Do** garder la navigation et les contrôles standard ; le fil conducteur se voit dans la typographie, la couleur, la densité et les gestes.
- **Do** rendre la liste de courses lisible à bout de bras et utilisable d'une main, une enseigne à la fois au téléphone.
- **Do** viser WCAG 2.1 AA : contraste du texte, focus visible, libellés accessibles sur les boutons à icône.
- **Do** écrire le moins possible : libellés à l'infinitif, messages au présent impersonnel.
- **Do** écrire en écriture inclusive, au point médian.

### Don't:

- **Don't** utiliser de photo, d'illustration de plat ni d'emoji, nulle part.
- **Don't** attacher un plat à un jour : ni bandeau de semaine, ni calendrier, ni séquence entre les plats.
- **Don't** poser un aplat de couleur vive en fond, ni aligner beaucoup de couleurs vives en grille ou en éventail (les nuanciers ont été écartés).
- **Don't** mettre de fond sombre dans le thème clair ; le mode sombre viendra du design system.
- **Don't** imiter le papier : texture de carton, coins cornés, ombres réalistes, papier ligné en image.
- **Don't** utiliser de police manuscrite, de machine à écrire ou de chasse fixe.
- **Don't** utiliser d'ombre dure décalée, de verre dépoli, de texte en dégradé ni de bordure de couleur sur le côté d'une carte.
- **Don't** construire une page de recette complète : ni étapes, ni quantités, ni temps, ni portions.
- **Don't** ressembler aux applications de planification de repas : grille de cartes à photo, calendrier repas par repas.
- **Don't** mettre le décalage d'encre ailleurs que sur les grands titres.
- **Don't** interpeller la personne (ni « tu » ni « vous »), ni expliquer l'interface par du texte.

---

## Pages et zoning

À venir à l'étape 7.

---

## Annexes : d'où viennent ces règles

Des constats, pas des décisions. Ils gardent la trace de ce qui a mené aux règles ci-dessus.

### Les pistes (étape 4)

Planche : https://claude.ai/artifact/WMC6coyTWwVDTHeqwqveKq, source dans `pistes/index.html`. Un prototype rapide de trois fils conducteurs, sur les recettes du foyer d'origine : toutes les recettes, une recette ouverte, la liste de courses, au téléphone et à l'ordinateur.

- **« La boîte à fiches »** : retenue pour l'interface et pour les pastilles en tache d'encre.
- **« L'imprimé fait maison »** : retenus de sa recette ouverte, les polices et les couleurs. Dans le prototype : Bricolage Grotesque, grasse et étroite pour le titre, en largeur pleine pour le texte ; le texte à l'encre bleue sur un papier blanc cassé ; des encres de risographie chaudes (orange, jaune, rose, rouge) en grandes taches granuleuses, relevées de bleu et de vert ; des points d'encre de couleur devant les ingrédients ; des tampons ronds à l'encre rouge ; le titre légèrement décalé d'une encre orange. Ce sont les valeurs de départ de l'étape 6, pas des décisions. Deux écarts décidés depuis : les tampons seront rectangulaires, et la pastille, calculée à partir du nom dans le prototype, le sera à partir des ingrédients.
- **« La carte de la maison »** : non retenue. Risques notés à la proposition : proche du menu « Table » (lui-même une application de planification de repas) et du rendu par défaut des IA (fond crème, titres à empattements en italique).

### Ce que dit le moodboard

Planche : https://claude.ai/artifact/At55zEfqrpsK2ZUT76Jiaf, instantané figé dans `moodboard/index.html`. Relevé « Ce qui revient » final : 14 références gardées, 8 écartées.

**Principes posés pendant le tri**

- **Ne pas ressembler aux applications de planification de repas** : elles se ressemblent toutes. Les références viennent d'autres types d'applications (notes, émotions, tâches) et d'objets du quotidien (papeterie, menus, fiches).
- **Aucune photo à gérer**, ni par recette ni par ingrédient : l'intérêt visuel vient de la couleur, de la typographie et des formes (voir `PRODUCT.md`, Hors périmètre).
- **Une vue recette très simple** : un nom et ses ingrédients. Ce n'est pas une application de recettes.
- **Aucun jour** : la semaine est une réserve où l'on pioche, pas un calendrier (principe produit n° 6). Pas de bandeau de semaine, pas de séquence entre les plats.

**Ce qui revient**

- **Le papier qu'on écrit** (5 références) : post-it, liste lignée surlignée, classeur à onglets, fiches tapées à la machine, fiche d'emprunt tamponnée. On surligne, on barre, on tamponne ; le papier reste organisé (lignes, onglets, cases).
- **La couleur floue et granuleuse** (5) : des taches aux bords flous, du grain, des dégradés chauds (rouge, orange, jaune) relevés de bleu et de vert.
- **Une pastille par recette** (4) : une petite icône de couleur générée à partir du nom de la recette (le menu « Table », Boring Avatars), à la place d'une photo.
- **Rond, pas en grille** (4) : des mots dans des bulles, des blocs très arrondis, un menu qui fait le tour de la page.
- **Le menu imprimé** (3) : des titres à empattements, de l'italique, de petites capitales espacées pour les détails, des filets entre les lignes.

**Ce qui tirait dans deux sens, et comment c'est tranché**

- **Le papier ou la couleur floue** : tranché par le fil conducteur. Le papier est le support, la couleur est de l'encre posée dessus.
- **Deux écritures** (les empattements du menu, ou la main et la machine à écrire) : tranché par le choix des pistes. Une seule grotesque ; la main passe par les gestes.
- **Rangé ou en vrac** : deux lieux, la boîte rangée et la table où l'on pioche.

**Ce qui manquait encore**

- Une recette ouverte, très simple : la fiche (voir Components).
- La façon de montrer les plats déjà cuisinés : le tampon daté.
- La liste de courses en magasin, cochée d'une main : le bloc par enseigne.
- Le ton des textes en français : voir Ton éditorial. Le mouvement : voir Overview.

### Point de départ (avant la refonte)

**Ce que disait l'ancien PRD** (`food-planner-prd.md`, janvier à mars 2026, dans l'historique git)

- **Palette** : tons naturels et terreux (sage, cream, sand, terracotta, bark), « pour la cohérence avec des valeurs écologiques » (recommandation d'une conversation avec Claude, janvier 2026).
- **Typographie** : DM Sans pour le texte, Fraunces pour les titres.
- **Style** : design minimaliste, interface sobre.
- **Écrans** : desktop-first, au moins 1 280 px de large recommandés pour l'usage côte à côte, puis adaptation progressive à la tablette.
- **Jetons** : couleurs, espacements, rayons, ombres.
- **Composants réutilisables** : Button, Card, Panel.
- **Détails d'interface** : une coche verte sur une recette sélectionnée, « Ma liste » dans un panneau à droite, une icône × pour retirer un plat, une icône ❤️ pour les favoris.
- **Accessibilité** : 14 px minimum pour le texte courant ; attention au contraste du texte sur des tons terreux.

**Ce que fait l'application** (constaté en novembre 2026)

- **Origine** : l'interface vient de la maquette de janvier 2026 (`maquette-app-courses.jsx`), dont la palette était « à affiner avec codes hexa définitifs ».
- **Jetons** (`src/tokens.js`) : sage `#8B9A7D`, sage foncé `#6B7A5D`, sage clair `#E8EDE5`, cream `#FAF8F5`, sand `#E8E2D9`, terracotta `#C4A484`, bark `#5C4D3C`, bark clair `#8B7355`, une échelle de gris chauds, des espacements de 4 à 32 px, des rayons et des ombres.
- **Police** : Inter, avec repli sur la police système. DM Sans et Fraunces, prévues par l'ancien PRD, ne sont utilisées nulle part.
- **Navigation** : un en-tête à cinq entrées (Planning, Recettes, Courses, Enseignes, Historique).
- **Composants** : Header, Card, Button, Panel, et un toast de confirmation.
- **Écrans** : pensés pour l'ordinateur. Aucune adaptation au téléphone (issue #4).

**Déjà dépassé** : le desktop-first (l'ordinateur et le téléphone comptent autant), la palette terreuse et les polices de l'ancien PRD (remplacées par le fil conducteur).

**Identité** : l'application est publiée sous l'organisation **Fait maison**. Le logo viendra plus tard (issue #6) : l'identité sera retravaillée en parallèle et dépendra du design fait ici.

## Essayé puis écarté

Au tri du moodboard :

- **Ranger les plats par jour ou en séquence** (Structured, un journal d'humeur, un chemin qui relie des étapes) : la semaine n'a pas de jours.
- **Les aplats de couleur nets comme seule couleur** (deux nuanciers, des cartes à pastilles, les bandes en dégradé de Clear) : écartés au second tri. Leçon confirmée, « flou pour l'ambiance » : la couleur qui fait l'atmosphère (fonds, halos, taches) est floue et granuleuse ; les objets qu'on manipule (fiche, post-it, bulle, étiquette) peuvent rester en aplat doux, comme dans les références gardées (bulles de How We Feel, pastilles de l'appli de santé, ronds du menu « Table », pile de fiches, post-it).
- **Les fonds noirs** (Clear, un tableau à lettres de café) : écartés. How We Feel est gardé malgré son fond noir, pour ses bulles. Leçon confirmée : l'application est pensée en clair ; un mode sombre, tiré de la palette claire, viendra avec le design system (étape 10) et suivra le réglage de l'appareil.

Sur la planche des pistes :

- **« La carte de la maison »** : le menu de restaurant (empattements, italique, filets, pastille à deux ronds), non retenu.
- **La police machine à écrire et la table gris-vert de « La boîte à fiches »** : remplacées par les polices et les couleurs de la recette de « L'imprimé fait maison ».
- **L'affiche de « L'imprimé fait maison »** (la recette ouverte en grande image) : la fiche posée sur la table la remplace ; ses encres passent dans le halo.

À la relecture des guidelines :

- **Le tampon rond de « L'imprimé fait maison »** : le tampon rectangulaire de « La boîte à fiches » est gardé.
- **La pastille calculée à partir du nom** : elle changeait quand on renommait une recette ; elle suit désormais les ingrédients.
- **« Ma liste »** : le nom actuel des plats choisis, remplacé par « Cette semaine » pour ne pas avoir deux listes à côté de la liste de courses.
