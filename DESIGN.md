---
name: Cambuse
description: La boîte à fiches de la cuisine, pour choisir ce qu'on va cuisiner et faire les courses.
# Jetons capturés depuis design-system/styles/tokens.css (étape 10), qui fait foi.
# Clair « Imprimé » ; les valeurs « Nuit bleutée » (sombre) portent le suffixe -nuit.
colors:
  encre: "#26399A"
  encre-pale: "#56629F"
  table: "#EFEEE9"
  fiche: "#FBFAF7"
  tampon: "#C23744"
  orange: "#FF6C2F"
  jaune: "#FFD21F"
  rose: "#FF9CC2"
  rouge: "#F15060"
  bleu-pastille: "#3255A4"
  vert-pastille: "#00A95C"
  surligneur: "color-mix(in srgb, #FFD21F 45%, transparent)"
  surligneur-garde: "color-mix(in srgb, #00A95C 22%, transparent)"
  erreur: "#8C1D4E"
  avertissement: "#7A5200"
  confirmation: "#1E6B52"
  table-nuit: "#14162A"
  fiche-nuit: "#1E2240"
  fiche-levee-nuit: "#262A4C"
  encre-nuit: "#DCE1FF"
  encre-pale-nuit: "#A4ACD8"
  tampon-nuit: "#FF7D89"
  surligneur-nuit: "color-mix(in srgb, #FFD21F 16%, transparent)"
  surligneur-garde-nuit: "color-mix(in srgb, #00A95C 22%, transparent)"
  erreur-nuit: "#EFA2DA"
  avertissement-nuit: "#E8B865"
  confirmation-nuit: "#7FD6AE"
typography:
  titre-ecran:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 78"
  titre-ecran-ordinateur:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 78"
  recette-ouverte:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 78"
  nom-en-liste:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 90"
  article:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.4
  texte:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.4
  ligne-pale:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.84375rem"
    fontWeight: 400
    lineHeight: 1.2
    fontFeature: "'tnum'"
  etiquette:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    letterSpacing: "0.1em"
  tampon:
    fontFamily: "Bricolage Grotesque, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "0.09em"
rounded:
  papier: "2px"
  onglet: "4px 4px 0 0"
  zone-texte: "1rem"
  pilule: "999px"
  rond: "50%"
spacing:
  "2": "0.125rem"
  "4": "0.25rem"
  "8": "0.5rem"
  "12": "0.75rem"
  "16": "1rem"
  "20": "1.25rem"
  "24": "1.5rem"
  "32": "2rem"
  "40": "2.5rem"
  "48": "3rem"
  "64": "4rem"
components:
  bouton-principal:
    backgroundColor: "{colors.encre}"
    textColor: "{colors.fiche}"
    rounded: "{rounded.pilule}"
    height: "3.25rem"
    padding: "0 1.5rem"
  bouton-secondaire:
    backgroundColor: "{colors.fiche}"
    textColor: "{colors.encre}"
    rounded: "{rounded.pilule}"
    height: "3rem"
    padding: "0 1.25rem"
  bouton-icone:
    backgroundColor: "{colors.fiche}"
    textColor: "{colors.encre}"
    rounded: "{rounded.rond}"
    size: "2.75rem"
  champ:
    backgroundColor: "{colors.fiche}"
    textColor: "{colors.encre}"
    rounded: "{rounded.pilule}"
    height: "3rem"
    padding: "0 1rem"
  fiche-rangee:
    backgroundColor: "{colors.fiche}"
    textColor: "{colors.encre}"
    rounded: "{rounded.papier}"
    height: "4rem"
    padding: "0.5rem 0.5rem 0.5rem 0.75rem"
  fiche-posee:
    backgroundColor: "{colors.fiche}"
    textColor: "{colors.encre}"
    rounded: "{rounded.papier}"
    height: "7.375rem"
    padding: "0.75rem"
  ligne-article:
    textColor: "{colors.encre}"
    typography: "{typography.article}"
    height: "3rem"
    padding: "0 0.875rem"
  tampon:
    textColor: "{colors.tampon}"
    typography: "{typography.tampon}"
    rounded: "{rounded.papier}"
    padding: "0.25rem 0.5rem 0.125rem"
  onglet:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.table-nuit}"
    rounded: "{rounded.onglet}"
    padding: "0.375rem 0.75rem 0.25rem"
---

# Cambuse : règles visuelles et éditoriales

> Les guidelines de l'étape 5 (`methode-design-site-lila.md`), rédigées à partir de `PRODUCT.md`, du benchmark, du moodboard et de la planche des pistes. Les choix de l'étape 6 (palette, police, décalage d'encre, coins du papier, habillage du fond de page, marque d'un article pris) y sont reportés ; elles ont été comparées sur un prototype de la piste (`prototype/`). Les autres valeurs (tailles, espacements, ombres, rayons des contrôles, couleurs d'états, mode sombre, mouvement, icônes) ont été fixées au design system (étape 10), dans `design-system/` : `styles/tokens.css` est le seul fichier où s'écrit une valeur, et le catalogue (`design-system/index.html`) montre chaque composant dans toutes ses positions et tous ses états. Les marques entre crochets renvoient aux étapes suivantes.

---

## Overview

**Fil conducteur : « La boîte à fiches »**

Cambuse est la boîte à fiches de la cuisine. Chaque recette est une fiche : un nom et ses ingrédients, sans place pour plus. La boîte range la bibliothèque. Quand on a le temps, on sort quelques fiches et on les pose sur la table ; chaque soir, on y pioche. La liste de courses s'écrit d'après elles, sur un bloc qu'on emporte en magasin et qu'on nettoie au retour. Quand un plat est cuisiné, sa fiche reçoit un tampon daté du jour et retourne dans la boîte ; les dernières restent un moment au bord de la table.

Le papier est le support, la couleur est de l'encre posée dessus. Le texte est imprimé à l'encre, les recettes portent une tache d'encre, l'ambiance vient d'encres de risographie qui se superposent, avec du grain et des bords flous. La main se voit dans les gestes (surligner, barrer, tamponner), jamais dans une police manuscrite.

C'est un outil qu'on utilise presque chaque jour, souvent d'une main, en magasin ou en cuisine. On doit savoir où est tout avant de remarquer le monde. Le fil conducteur apporte la typographie, la couleur, la densité et quelques gestes signature ; il ne fournit ni la navigation ni les contrôles, qui restent ceux qu'on connaît.

**Caractéristiques clés :**

- **Clair d'abord** : un papier clair. Le mode sombre, « Nuit bleutée », est tiré de la palette claire et suit le réglage de l'appareil (voir Colors).
- **Flou pour l'ambiance, aplat doux pour les objets** : les halos et taches d'ambiance sont flous et granuleux ; les fiches, onglets et traits de stylo restent nets.
- **À fond perdu** : les taches d'encre débordent des bords de l'écran, en haut et en bas, comme sur un imprimé ; la fiche ouverte garde son halo.
- **Une pastille par recette** : une tache d'encre calculée à partir des ingrédients. Aucune photo.
- **Rangé dans la boîte, posé sur la table** : la bibliothèque suit l'ordre alphabétique ; la table n'a ni jours ni ordre.
- **Une seule famille de caractères**, Bricolage Grotesque : grasse et étroite pour les titres, plus sage pour le texte.
- **Le texte à l'encre de couleur**, jamais en noir ni en gris.
- **Le papier net, les contrôles ronds** : fiches, feuilles et onglets aux coins presque droits, comme du papier coupé ; boutons en pilule, champs et pastilles arrondis.
- **Les gestes signature** : l'onglet, le tampon daté, le surligneur, le trait qui barre.

### Mouvement

Le mouvement vient des gestes du fil conducteur, un seul par action : une fiche qui sort de la boîte ou y retourne, un tampon qui se pose, un trait qui barre un article. Il est bref, part d'un état déjà visible et se coupe quand l'appareil demande moins d'animations. Aucune animation d'entrée répétée sur chaque bloc. Ni rebond, ni effet élastique.

| Geste | Durée | Courbe | Ce qui bouge |
|---|---|---|---|
| Le tampon qui se pose | 200 ms | sortie expo | échelle 1,12 → 1, opacité 0 → 1, l'angle déjà penché ; une seule fois |
| Le trait qui barre | 180 ms | sortie quart | tracé de gauche à droite ; le mot pâlit en même temps |
| La fiche qui sort de la boîte | 240 ms | sortie expo | monte de 24 px et apparaît ; 12 px à l'ordinateur, à côté de la liste |
| La fiche qui y retourne | 180 ms | entrée quart | le chemin inverse, plus vite |
| La confirmation en place | 120 ms | sortie quart | fondu croisé avec le bouton qu'elle remplace |
| Le bandeau bref | 160 ms | sortie quart | monte de 8 px et apparaît ; reste 4 s, s'efface en 160 ms |
| Survol, appui | 100 ms | sortie quart | la couleur seule |

Courbes : sortie expo `cubic-bezier(.16, 1, .3, 1)`, sortie quart `cubic-bezier(.25, 1, .5, 1)`, entrée quart `cubic-bezier(.5, 0, .75, 0)`. Quand l'appareil demande moins d'animations, tout change d'un coup : aucun déplacement, aucun tracé, aucun fondu.

## Colors

Un papier clair et des encres de risographie : une encre bleue pour le texte, des encres chaudes pour l'ambiance, relevées de bleu et de vert dans les pastilles. Palette « Imprimé », retenue à l'étape 6 : les encres de la recette ouverte de la troisième piste, gardées telles quelles (voir Annexes).

### Encre (primary)

- **Encre** `#26399A` : un bleu d'encre, pas du noir. Elle sert au texte, aux icônes, aux traits des fiches, aux gestes de stylo de la liste de courses, au bouton principal plein. 9,4:1 sur la fiche, 8,5:1 sur la table.
- **Encre pâle** `#56629F` : la même encre, éclaircie, pour le texte secondaire posé sur le papier (dernière date cuisinée, compteurs d'une feuille, article pris). Jamais un gris neutre. 5,5:1 sur la fiche.

### Encres d'ambiance (secondary)

- **Encres chaudes** : orange `#FF6C2F`, jaune `#FFD21F`, rose `#FF9CC2`, rouge `#F15060`. Elles font les taches floues aux bords de l'écran et le halo d'une fiche ouverte, et se superposent comme à l'impression, avec du grain. Jamais derrière du texte courant.
- **Encres des pastilles** : les encres chaudes, plus un bleu `#3255A4` et un vert `#00A95C`. Chaque pastille en combine deux.

### Encres de marque (tertiary)

- **Tampon** `#C23744` : une seule encre pour tous les tampons. Elle ne sert à rien d'autre. 5,1:1 sur la fiche.
- **Surligneur** : le jaune `#FFD21F` à 45 % d'opacité (55 % au prototype de l'étape 6, baissé au design system pour la marge de contraste), posé sur le nom d'un produit basique dans la liste de courses. Il le marque seul, sans autre mention, et reste sur un basique pris. Contrastes : encre dessus 8,0:1, encre pâle (basique pris) 4,7:1. En sombre, un jaune à 16 % sur la fiche (`#423E3B`) : encre 8,2:1, encre pâle 4,8:1. Le surligneur lui-même reste sous 3:1 avec le papier (1,2:1 en clair, 1,5:1 en sombre) : accepté, car être basique est une indication secondaire, annoncée aussi aux lecteurs d'écran.
- **Surligneur du garde-manger** : le vert `#00A95C` à 22 %, posé sur un ingrédient de la fiche ouverte qui est déjà au garde-manger (décembre 2026, retour de recette). Même forme que le surligneur jaune, autre couleur : le jaune reste aux basiques de la liste de courses. Contrastes : encre dessus 7,4:1 en clair, 8,7:1 en sombre. « au garde-manger » est dit aux lecteurs d'écran.
- **Décalage d'encre** : le rose `#FF9CC2` (voir Typography).
- **Intercalaires et onglets** : les six encres (orange, jaune, rose, rouge, bleu, vert), pleines, en aplat, dans les deux modes, pour les lettres de la boîte, les mois de l'historique et les enseignes (des encres mêlées au papier ont été jugées trop ternes, puis trois encres trop peu). Leur texte est à l'encre de nuit `#14162A`, de 5,1:1 (rouge) à 12,3:1 (jaune) ; sur le bleu, au papier de la fiche, 6,8:1. Une enseigne garde toujours la sienne. Au téléphone, l'onglet actif prend le papier de la feuille et l'encre bleue.

### Papier (neutral)

- **Table** `#EFEEE9` : le fond des écrans, un papier clair à peine soutenu. Blanc cassé neutre, ni crème ni beige.
- **Fiche** `#FBFAF7` : le papier le plus clair, pour les fiches, les feuilles et les champs. Table et fiche ne se distinguent que par la clarté.
- **Filets** : l'encre à 18 %, pour les lignes d'une fiche et les séparations ; à 42 % pour le contour des champs et des boutons secondaires.

### États

L'erreur, l'avertissement et la confirmation ont leurs couleurs propres, distinctes du tampon et des encres d'ambiance, et ne s'expriment jamais par la couleur seule : chaque message porte une icône, un contour de 2 px et un texte.

- **Erreur** `#8C1D4E` : un bordeaux, plus sombre et plus violacé que le tampon. Icône « ! » dans un rond. 8,4:1 sur la fiche, 7,5:1 sur la table.
- **Avertissement** `#7A5200` : un ocre sombre. Icône triangle. 6,6:1 sur la fiche, 6,0:1 sur la table.
- **Confirmation** `#1E6B52` : un vert sapin, loin du vert vif des pastilles. Icône coche. 6,1:1 sur la fiche, 5,5:1 sur la table.

Le message se pose sur le papier de la fiche ; le contour et l'icône prennent l'encre de l'état, le texte reste à l'encre. Sous un champ en erreur, le message est à l'encre de l'erreur et le contour du champ s'épaissit.

### Mode sombre : « Nuit bleutée »

Tiré de la palette claire, il suit le réglage de l'appareil. La table et la fiche prennent un bleu nuit tiré de l'encre, le texte une encre très claire, légèrement bleue : la règle de l'encre tient, jamais de blanc ni de gris neutre. Le papier se distingue de la table par la clarté, comme en clair.

| Rôle | Clair | Sombre | Contraste en sombre (fiche / table) |
|---|---|---|---|
| Table | `#EFEEE9` | `#14162A` | |
| Fiche | `#FBFAF7` | `#1E2240` | |
| Fiche levée | `#FBFAF7` | `#262A4C` | |
| Encre | `#26399A` | `#DCE1FF` | 12,0 / 13,8 |
| Encre pâle | `#56629F` | `#A4ACD8` | 7,0 / 8,0 |
| Tampon | `#C23744` | `#FF7D89` | 6,3 / 7,3 |
| Erreur | `#8C1D4E` | `#EFA2DA` (orchidée, loin du rose d'ambiance) | 8,0 / 9,2 |
| Avertissement | `#7A5200` | `#E8B865` | 8,4 / 9,7 |
| Confirmation | `#1E6B52` | `#7FD6AE` | 8,9 / 10,3 |
| Onglets | les six encres pleines, texte `#14162A` (papier sur le bleu) | les mêmes | 5,1 à 12,3 |
| Surligneur | `#FFD21F` à 45 % | `#FFD21F` à 16 % (`#423E3B` sur la fiche) | encre 8,2, encre pâle 4,8 |

- **Encres d'ambiance et des pastilles** : les mêmes, à moitié d'intensité dans les taches et le halo ; les pastilles gardent leurs encres.
- **Profondeur** : la fiche levée s'éclaircit un peu (`#262A4C`) au lieu de compter sur l'ombre, qui devient noire et plus dense.
- **Bouton principal** : plein à l'encre claire, libellé au bleu de la fiche.

**La règle de l'encre.** Le texte est imprimé à l'encre : jamais noir pur, jamais gris neutre. Le texte secondaire est la même encre, éclaircie.

**L'encre pâle reste sur le papier.** Sur la table, où se posent les taches, le texte secondaire (compteurs, garde-manger, navigation) est à l'encre pleine : l'encre pâle n'y garde pas 4,5:1 sous une tache (3,1:1 sous la plus dense, 5,0:1 sur la table nue). L'encre pleine garde 4,8:1 sous la tache la plus dense, en clair comme en sombre (4,7:1).

**La règle du flou.** La couleur qui fait l'atmosphère a des bords flous et du grain. Un aplat de couleur vive ne sert jamais de fond ; les aplats restent doux et réservés aux objets qu'on manipule.

**La règle des trois encres.** Hors pastilles, un écran n'imprime pas plus de trois encres d'ambiance à la fois, comme un tirage en risographie. Les pastilles restent petites pour que la bibliothèque ne devienne pas un nuancier. Comme les pastilles, les onglets n'entrent pas dans ce compte : ils portent les six encres, en petits aplats d'objets ; la règle vaut pour les taches et le halo.

## Typography

**Police de titre :** Bricolage Grotesque (Google Fonts, variable en graisse, en largeur et en taille optique), retenue à l'étape 6. Pour les titres : graisse 800, largeur 78 %, interlettrage −0,035 em.
**Police de texte :** la même famille, en graisse normale et en largeur pleine. Noms de recette en liste : gras, largeur 90 %.
**Pas de troisième police.** Ni machine à écrire, ni manuscrite, ni chasse fixe.

**Caractère :** une seule voix imprimée, franche et chaleureuse, qui change de graisse et de largeur plutôt que de famille. Les titres ont la présence d'une affiche, le texte reste un outil.

### Hiérarchie

L'échelle « affiche mesurée » : la police étroite paraît plus petite qu'une grotesque de largeur pleine, les titres grandissent d'autant. Tailles au téléphone / à l'ordinateur, écrites en rem dans les jetons pour suivre le réglage de taille de l'appareil.

- **Titre d'écran** : gras, étroit, serré ; le nom de l'écran (Au menu, Courses, Recettes). Un seul par écran. 36 / 48 px, graisse 800, largeur 78 %, interlettrage −0,035 em, interligne 1.
- **Nom de la recette ouverte** : le même registre que le titre d'écran, sur la fiche ouverte. 30 / 36 px, trois lignes au plus.
- **Nom de recette en liste** : gras, plus petit, sur deux lignes au plus. 17 px, graisse 700, largeur 90 % ; 15 px sur une fiche posée petite.
- **Texte** : ingrédients, messages, 16 px. En magasin, les articles se lisent à bout de bras : ils sont plus grands que le texte courant, 18 px au téléphone, 16 px à l'ordinateur.
- **Ligne pâle** : la dernière fois cuisinée, à l'encre pâle, 13,5 px. **Compteur** : 15 px, chiffres tabulaires.
- **Étiquette** : en-têtes de section (« Cuisinée », « Cuisinés »). 12 px, capitales, interlettrage +0,1 em, graisse 700.
- **Lettrage de tampon** : capitales espacées ; la date (« 12 NOV. ») ou « AU MENU ». 11 px, interlettrage +0,09 em, graisse 700 ; 10 px dans une fiche rangée.
- **Navigation** : 12 px sous l'icône au téléphone, 16 px à l'ordinateur.

**La règle du décalage.** Le décalage d'encre (une seconde encre légèrement décalée sous les lettres, comme une impression mal repérée) est réservé aux grands titres : titre d'écran et nom de la recette ouverte. Jamais sur le texte courant, un bouton ou une étiquette. Retenu à l'étape 6 : l'encre rose, décalée de 2 px vers la droite et de 1,5 px vers le bas, sans flou.

**La règle de la main.** La main se voit dans les gestes (surligner, barrer, tamponner), pas dans une police manuscrite ni dans une machine à écrire.

**Chiffres et signes.** Chiffres tabulaires pour les compteurs (« 4 sur 47 »). La police doit dessiner proprement le point médian de l'écriture inclusive, les ligatures « œ » et les capitales accentuées : c'est le cas de Bricolage Grotesque (vérifié à l'étape 6, ainsi que les guillemets français et l'apostrophe typographique).

## Layout

Un outil d'abord : la navigation, les contrôles et l'organisation des écrans restent standard. La navigation et le découpage des pages se décident au zoning (étape 7) ; le fil conducteur impose seulement ce qui suit.

- **Deux lieux.** La boîte, rangée : la bibliothèque par ordre alphabétique, avec un intercalaire par lettre et, au téléphone, un index A–Z sur le bord. La table, posée : les plats au menu, sans jours, sans ordre et sans grille de calendrier : deux colonnes de fiches posées au téléphone, trois à l'ordinateur.
- **Une fiche tient sur un écran.** La recette ouverte est une seule fiche : pastille, nom, ingrédients, tampons. Ni onglets, ni sections repliées, ni étapes. Avec 10 à 15 ingrédients, elle tient sur un écran de téléphone.
- **Les courses se lisent par enseigne.** Au téléphone, une enseigne à la fois, choisie par des onglets ; à l'ordinateur, toutes les enseignes côte à côte, et on glisse un article d'une enseigne à l'autre.
- **D'une main en magasin.** La ligne d'article entière se touche, l'action principale est à portée de pouce, en bas de l'écran.
- **Le téléphone et l'ordinateur comptent autant.** Mêmes lieux, mêmes noms, mêmes gestes. À l'ordinateur, la fiche s'ouvre à côté de la boîte sans la quitter.
- **L'ambiance reste en marge, à fond perdu.** Les taches d'encre débordent des bords de l'écran, coupées par le cadre : un groupe en haut, un autre en bas, dans le coin opposé. Elles restent en place et la liste défile par-dessus. Elles se placent loin des textes posés sur la table (compteurs, garde-manger) ; au-dessus du bouton principal, la liste s'efface et laisse voir la table. La fiche ouverte garde son halo. Chaque groupe tient dans un carré de 20 rem qui déborde de 6 rem du coin de l'écran (en haut à droite, en bas à gauche) ; le placement fin par écran se règle dans l'application.
- **Rythme.** Serré à l'intérieur d'un groupe (les lignes d'une fiche, les articles d'une enseigne), large entre les groupes. Échelle d'espaces : 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 px ; 8 à 12 px dans un groupe, 24 à 32 px entre les groupes. Gouttière de 16 px au téléphone ; à l'ordinateur, 12 colonnes, marges de 48 px, gouttières de 24 px.
- **Hauteurs des contrôles.** Bouton principal 52 px au téléphone, 44 px à l'ordinateur ; secondaire 48 / 44 px ; petit 40 / 36 px ; bouton à icône seule 44 px (36 px visibles dans une ligne, la zone tactile reste de 44 px). Ligne d'article 48 px au moins au téléphone, 42 px à l'ordinateur.

## Elevation & Depth

Des feuilles de papier posées sur une table. La profondeur suit trois couches : la table, les fiches posées, la fiche ouverte qu'on vient de soulever. Les ombres sont courtes et douces, avec un léger décalage vers le bas, comme du papier sur un plan de travail.

**La règle du papier posé.** Seuls les objets de papier (fiche, feuille) ont une ombre. Les boutons, les champs, les onglets et les pastilles n'en ont pas.

**La règle de la feuille levée.** Une ombre plus marquée n'appartient qu'à ce qu'on tient en main : la fiche ouverte, une feuille qui glisse par-dessus l'écran, un article qu'on déplace.

Le halo d'encre n'est pas une ombre : c'est de la couleur posée sur la table, sans effet de relief. Ni verre dépoli, ni ombre dure décalée, ni lueur colorée autour des objets.

Les trois couches, teintées de l'encre plutôt que de noir :

- **Table** : aucune ombre.
- **Papier posé** (fiche rangée ou posée, feuille) : `0 1px 1px` encre à 9 %, puis `0 3px 8px -2px` encre à 13 %.
- **Feuille levée** (fiche ouverte, article qu'on déplace) : `0 2px 3px` encre à 10 %, puis `0 20px 40px -10px` encre à 28 %.

## Shapes

**La règle du papier coupé.** Le papier a des coins nets, comme une fiche coupée au massicot ; ce qu'on touche est rond. Retenu à l'étape 6 : un rayon de 2 px pour le papier, 4 px en haut des onglets.

- **Fiches et feuilles** : des rectangles aux coins presque droits. Une fiche reste une fiche : pas de coins cornés, pas de bord dentelé, pas de texture de carton.
- **Onglets** : la forme de l'intercalaire, coins à peine arrondis en haut, posé sur la feuille ou la lettre qu'il désigne. La même forme sert aux lettres de la boîte et aux enseignes.
- **Boutons** : en pilule. Les boutons à icône seule sont ronds.
- **Champs et filtres** : arrondis, comme les boutons ; l'index A–Z du téléphone est une pilule de papier.
- **Pastilles** : rondes, aux bords flous et granuleux.
- **Article pris** : barré d'un trait de stylo à l'encre, tracé à la main, qui déborde un peu du mot et change légèrement d'un article à l'autre. Rien devant l'article : ni case, ni puce.
- **Tampons** : rectangulaires, comme dans la piste 1, avec un cadre à l'encre du tampon. Légèrement penchés, chacun d'un angle différent ; ce sont les seuls objets penchés.
- **Lignes** : les ingrédients d'une fiche et les articles d'une feuille reposent sur des filets fins, comme un papier ligné. Le filet sous le nom de la recette est plus marqué.

**Rayons des contrôles** : boutons, champs d'une ligne, filtres et index A–Z en pilule ; la zone de texte des ingrédients, sur plusieurs lignes, 16 px ; boutons à icône seule et pastilles ronds.

## Components

Six composants, fixés aux wireframes (étape 8) : trois objets de papier (fiche, feuille, ligne) et trois contrôles (bouton, champ, navigation). Ces noms désignent des formes : ils servent dans `DESIGN.md`, le design system et le code, jamais à l'écran (voir Ton éditorial). La pastille, le tampon et l'onglet sont des parties de ces composants : ils gardent leur nom, mais n'ont pas d'états propres.

### Fiche

Une recette, toujours la même fiche, en quatre positions :

- **rangée** : dans la bibliothèque (Recettes), sous un onglet de lettre. Pastille, nom, puis une ligne d'encre pâle : la dernière fois où la recette a été cuisinée (« Cuisinée le 12 oct. », « Jamais cuisinée » ; avec le tri par dernière fois cuisinée, « Pas cuisinée depuis 9 semaines »). Le tampon « Au menu » se voit d'un coup d'œil, posé devant la date ; ajout au menu d'un geste. La même fiche rangée sert à l'historique ;
- **posée** : sur la table (Au menu). Pastille et nom, sans ordre ; un plat cuisiné porte le tampon de sa date ;
- **ouverte** : la recette en main, plein écran au téléphone, à côté de la liste à l'ordinateur. Pastille, nom, filet d'en-tête, ingrédients sur des lignes, puis « Cuisinée » et ses tampons, autant que l'écran en montre, les plus récents d'abord ; l'action du menu ;
- **vierge** : la saisie d'une recette, un nom puis un ingrédient par ligne. Elle sert aussi à modifier une recette : « Modifier » ouvre la fiche vierge remplie avec son nom et ses ingrédients, sous le titre « Modifier la recette ».

Parties de la fiche :

- **Pastille (tache d'encre)** : une tache de deux encres, floue et granuleuse, calculée à partir des ingrédients de la recette : la même partout et sur tous les appareils. Elle change quand les ingrédients changent, pas quand la recette est renommée. Tailles : 36 px rangée, 40 px posée, 28 px posée petite, 72 px ouverte au téléphone, 90 px à l'ordinateur. Elle n'est jamais remplacée par une photo, une illustration ou un emoji.
  - **Calcul** : les ingrédients sont normalisés (minuscules, sans accents, espaces réduits, pluriel simple retiré, doublons fusionnés), triés, puis hachés ; le hachage tire, de façon déterministe, l'encre du grand rond (une des six encres des pastilles), celle du petit rond (une des cinq autres, soit 30 paires), la position du grand rond, la place et la taille du petit, et le grain du flou. Le nom et l'identifiant de la recette n'entrent pas dans le calcul.
  - **Deux recettes aux ingrédients très proches** : un seul ingrédient d'écart suffit à un tirage indépendant ; elles ont une chance sur 30 de partager leur paire d'encres, et leurs formes diffèrent. Deux recettes aux ingrédients identiques, et toutes les recettes sans ingrédient, partagent la même pastille : c'est accepté.
- **Tampon daté** : un jour où le plat a été cuisiné, « 12 nov. », avec l'année quand ce n'est pas l'année en cours (« 13 juil. 2025 »). Rectangulaire, encre du tampon, capitales espacées, légèrement penché, avec le grain d'un tampon encreur. Le même tampon, avec « Au menu » à la place de la date, marque une recette rangée qui est au menu. Il se pose avec un petit mouvement, une seule fois. Un tampon daté s'enlève par une petite croix ronde, à l'encre du tampon, qui apparaît en haut à droite au survol et au focus (au téléphone, au toucher du tampon) ; c'est vrai de tous les tampons datés, sur la fiche ouverte comme sur les plats cuisinés.

### Feuille

Une feuille de lignes : une enseigne dans les courses, une section du Foyer (produits basiques, garde-manger, enseignes). Son onglet, son titre et son compteur, ses lignes, puis une ligne pour en ajouter une. Une feuille « À répartir », en pointillés, recueille les articles sans enseigne.

Partie de la feuille et de la bibliothèque :

- **Onglet** : la forme de l'intercalaire, coins à peine arrondis en haut. Une lettre de la bibliothèque, ou une enseigne avec son nombre d'articles. L'onglet actif prend le papier de la feuille qu'il ouvre.

### Ligne

Tout ce qui s'écrit sur un filet : un ingrédient sur la fiche ouverte, un article de courses, une entrée du Foyer (produit basique, garde-manger, enseigne). Variantes :

- **article** : son nom ; un produit basique est surligné au jaune, sans autre mention (les lecteurs d'écran entendent « basique » après le nom). Un article qui sert à plusieurs plats au menu porte « (x2) », « (x3) »… à l'encre pâle. Toute la ligne se touche ; pour les lecteurs d'écran, elle reste une case à cocher. Un article pris est barré d'un trait de stylo et passe à l'encre pâle ; il reste à sa place. Le trait se trace avec un petit mouvement, de gauche à droite. À l'ordinateur, une poignée permet de le glisser vers une autre enseigne ;
- **ingrédient** : un nom sur son filet, sans action ;
- **entrée** : un nom et une action pour le retirer (ou le modifier, pour une enseigne) ;
- **d'ajout** : un champ sur le filet, en dernière ligne d'une feuille.

Les ingrédients retirés grâce au garde-manger sont signalés en bas de la liste de courses, en encre pâle.

### Bouton

- **Principal** : plein, à l'encre, en pilule. Un seul par écran (ajouter des plats, ajouter une recette, ajouter au menu, enregistrer).
- **Secondaire** : contour à l'encre, sur papier.
- **Icône seule** : rond, avec un libellé accessible.
- **Lien** : souligné, sans bord (« Tout l'historique », « Annuler »). **Puce** : un choix parmi d'autres (« Choisir l'enseigne »), pleine à l'encre une fois choisie.
- **États** : survol (l'encre mêlée au papier à 5 %, le principal un peu plus clair), appui (11 %, le bouton s'enfonce d'1 px ; au téléphone, le seul retour du toucher), focus visible par un anneau d'encre de 2,5 px décalé de 3 px, désactivé (l'encre à 10 % en fond, à 45 % pour le libellé, `aria-disabled` : il reste atteignable au clavier), en cours (désactivé, libellé au présent, « Enregistrement… »). Jamais un gris neutre.

### Champ

Recherche, ajout rapide d'un article, saisie d'une recette. Papier de la fiche, contour à l'encre, coins arrondis. Le message d'erreur s'écrit sous le champ et dit quoi faire. Aucun texte d'aide sous un champ.

### Navigation

Standard pour chaque appareil, décidée au zoning (étape 7). L'entrée active prend l'encre et une graisse plus forte. Icônes dessinées au trait, d'une seule épaisseur, aux extrémités arrondies ; jamais d'emoji (l'application actuelle utilise ❤️ pour les favoris).

### Icônes

Une grille de 24 × 24 (zone utile de 20, marges de 2), un trait de 1,75, des extrémités et des jonctions arrondies, un tracé net : la main reste dans les gestes, pas dans les icônes. L'entrée active de la navigation passe à 2,25. Affichées en 22 px (boutons, navigation), 20 px (champs) et 18 px (petits boutons, lignes) ; l'épaisseur reste visuellement la même à chaque taille. La liste : Au menu (deux fiches posées), Courses (une liste), Recettes (une boîte), Foyer (une maison), plus, coche, tampon, crayon, corbeille, retour, fermer, poignée, recherche, monter, descendre, sortie ; et pour les états, « ! » dans un rond, un triangle, une coche dans un rond. Décoratives (`aria-hidden`) : le libellé est porté par le bouton.

### Halo d'encre

Trois encres d'ambiance, floues, superposées, avec du grain. Sur chaque écran, des taches à fond perdu, aux bords ; derrière la fiche ouverte, un halo. Les couleurs du halo d'une fiche viennent de sa pastille ; quand la fiche est ouverte à l'écran, ce sont les trois encres de tout l'écran.

### États communs

Vide (un foyer qui démarre : la boîte vide mène à la première recette), chargement, erreur (enregistrement qui échoue), confirmation brève après une action. Formes fixées aux wireframes et dessinées au design system :

- **Vide** : une ligne à l'encre et une action.
- **Chargement** : la forme des fiches, immobile, à l'encre mêlée au papier ; aucune animation tournante.
- **Message** (erreur, avertissement, confirmation brève) : posé sur le papier, contour de 2 px et icône à l'encre de l'état, texte à l'encre (voir Colors, États). La confirmation brève reste 4 secondes ; elle remplace le bandeau plein à l'encre des wireframes.
- **Confirmation en place** : un cadre d'encre sur le papier, la phrase, l'action nommée en entier (principal) et « Garder » ou « Annuler ».
- **Échec d'enregistrement** : « La recette n'a pas été enregistrée. Merci de réessayer. » (« Il suffit de réessayer. » sur la planche figée des wireframes).
- **Nombre d'un onglet d'enseigne** : à l'encre du libellé, en graisse normale ; l'encre pâle des wireframes ne garderait pas 4,5:1 sur une teinte.

### Tranché au design system

Proposés au catalogue, puis validés à la clôture de l'étape 10.

- **Fiche rangée ouverte à côté** (ordinateur) : un contour d'encre de 2 px autour de la fiche, à la place du trait à gauche des wireframes, que la règle « pas de bordure de couleur sur le côté d'une carte » écarte.
- **Recherche par ingrédient** : l'ingrédient trouvé (« Avec **lentilles vertes** ») est en gras à l'encre ; le surligneur reste réservé aux basiques (jaune) et au garde-manger sur la fiche ouverte (vert).
- **La poignée** : elle se glisse, sans alternative au clavier à l'ordinateur (retouché à l'étape 12 : « Choisir l'enseigne » y est retiré).
- **Un article déjà à prendre, saisi une seconde fois** : il n'est pas ajouté ; sa ligne revient en vue et se signale une fois (un fond qui s'efface en 600 ms), et les lecteurs d'écran entendent « carottes : déjà dans la liste ».
- **Avertissement** : un seul écran en montre, la fiche vierge d'une recette modifiée ou supprimée sur un autre appareil pendant la saisie (voir « Tranché au cadrage technique »).

## Ton éditorial

**Très peu de texte.** L'interface parle par ses libellés, ses compteurs et ses gestes (tampon, surligneur, trait qui barre). Pas de phrase d'accueil, pas d'explication de l'écran ni d'aide sous un champ, pas de commentaire sur ce que la personne vient de faire : l'application doit se comprendre d'elle-même. Ce qui reste écrit est simple, concret et bref : pas de jargon, pas de ton publicitaire, pas de point d'exclamation, pas d'emoji.

### Ce qui s'écrit

- **Libellés** (boutons, onglets, navigation) : un verbe à l'infinitif ou un nom court. « Ajouter au menu », « Ajouter une recette », « Ajouter les basiques ».
- **Messages** (erreurs, écrans vides, confirmations quand elles sont nécessaires) : au présent impersonnel, une phrase courte qui dit ce qui s'est passé, puis ce qu'on peut faire. « La recette n'a pas été enregistrée. Merci de réessayer. » Un écran vide tient en une ligne et une action.
- **Indications** (compteurs, dernière fois cuisinée) : un chiffre ou quelques mots, pas une phrase. « 4 à cuisiner », « 4 sur 47 », « Pas cuisinée depuis 9 semaines ». On propose, on n'interdit jamais (principe produit n° 5).

### Sans interpeller

Ni tutoiement ni vouvoiement : les libellés sont à l'infinitif, les messages au présent impersonnel. L'application actuelle vouvoie ; ses textes seront réécrits.

### Vocabulaire unique

Un mot par chose, le même partout (écrans, `DESIGN.md`, code). Les noms viennent du vocabulaire de `PRODUCT.md` ; la métaphore de la boîte à fiches reste dans le visuel et n'entre pas dans les libellés. Les noms des composants (fiche, feuille, ligne) désignent des formes, pas des choses : ils servent dans `DESIGN.md` et le code, jamais à l'écran.

| On écrit | On n'écrit pas |
|---|---|
| recette (dans la bibliothèque), plat (une recette mise au menu) | fiche, boîte (la métaphore reste visuelle) |
| le menu ; « Au menu » pour les plats prévus | Ma liste (le nom actuel), Cette semaine, la semaine, le planning |
| historique | semaines passées, journal |
| liste de courses, courses (les articles à acheter) | panier, bon de commande |
| produits basiques, « les basiques » | produits récurrents, habituel |
| garde-manger | stock, inventaire, « ce que j'ai déjà » |
| enseigne | magasin, boutique (sauf dans une phrase) |
| cuisinée | faite, servie |

### Phrases et formats

- **Dates** : au jour, sans nom de jour. « 12 nov. » sur un tampon, « Cuisinée le 12 nov. » dans une ligne pâle ; l'année seulement quand ce n'est pas l'année en cours (« 13 juil. 2025 »). Les mois de l'historique en toutes lettres (« Novembre », « Décembre 2025 »). Jamais de semaine, et jamais de jour attaché à un plat à venir.
- **Nombres** : en chiffres. « 10 ingrédients », « 4 sur 47 ».
- **Minuscules** : les noms de recettes et les ingrédients (articles, produits basiques, garde-manger compris) s'écrivent en minuscules, mis ainsi à l'enregistrement, noms propres compris : « bourguignon aux champignons et lentilles », « champignons de paris ». Les titres d'écran, les libellés, les enseignes et le nom du foyer gardent leur capitale initiale.
- **Écriture inclusive** : au point médian quand il faut (« chacun·e »), et des tournures épicènes quand c'est possible (« les personnes du foyer »).

## Do's and Don'ts

### Do:

- **Do** réduire une recette à son nom, ses ingrédients et ses tampons datés.
- **Do** calculer une pastille tache d'encre par recette à partir de ses ingrédients, la même partout.
- **Do** imprimer le texte à l'encre de couleur, l'encre pâle pour le secondaire (la règle de l'encre).
- **Do** garder la couleur d'ambiance floue et granuleuse, à fond perdu aux bords de l'écran et derrière la fiche ouverte seulement (la règle du flou).
- **Do** montrer chaque état par un geste et une forme, pas par la couleur seule : un trait de stylo pour un article pris, tampon pour un plat cuisiné, surligneur jaune pour un produit basique, vert pour un ingrédient déjà au garde-manger.
- **Do** garder la navigation et les contrôles standard ; le fil conducteur se voit dans la typographie, la couleur, la densité et les gestes.
- **Do** rendre la liste de courses lisible à bout de bras et utilisable d'une main, une enseigne à la fois au téléphone.
- **Do** viser WCAG 2.1 AA : contraste du texte, focus visible, libellés accessibles sur les boutons à icône.
- **Do** écrire le moins possible : libellés à l'infinitif, messages au présent impersonnel.
- **Do** écrire en écriture inclusive, au point médian.

### Don't:

- **Don't** utiliser de photo, d'illustration de plat ni d'emoji, nulle part.
- **Don't** attacher un plat à un jour : ni semaine, ni calendrier, ni séquence entre les plats.
- **Don't** poser un aplat de couleur vive en fond, ni aligner beaucoup de couleurs vives en grille ou en éventail (les nuanciers ont été écartés).
- **Don't** mettre de fond sombre dans le thème clair ; le mode sombre a ses propres rôles de couleur.
- **Don't** imiter le papier : texture de carton, coins cornés, ombres réalistes, papier ligné en image.
- **Don't** utiliser de police manuscrite, de machine à écrire ou de chasse fixe.
- **Don't** utiliser d'ombre dure décalée, de verre dépoli, de texte en dégradé ni de bordure de couleur sur le côté d'une carte.
- **Don't** construire une page de recette complète : ni étapes, ni quantités, ni temps, ni portions.
- **Don't** ressembler aux applications de planification de repas : grille de cartes à photo, calendrier repas par repas.
- **Don't** mettre le décalage d'encre ailleurs que sur les grands titres.
- **Don't** interpeller la personne (ni « tu » ni « vous »), ni expliquer l'interface par du texte.

---

## Pages et zoning

Le zoning (étape 7) fixe les pages, la navigation et le contenu de chaque page, sans aucun style. Planche : `zoning/` (les zones sont décrites dans l'objet `ZONING` de son script).

### Pages

Quatre pages, et trois écrans qui s'ouvrent depuis elles :

- **Au menu** : les plats qu'on prévoit de cuisiner, sans jours ni ordre, puis les 6 derniers plats cuisinés, tamponnés de leur date. C'est la page d'arrivée. Elle ouvre l'**historique**.
- **Courses** : la liste de courses, par enseigne. Elle n'a pas de fin : elle se remplit des ingrédients des plats au menu, des basiques et de ce qu'on ajoute, et se vide des articles pris après les courses.
- **Recettes** : la bibliothèque, rangée par ordre alphabétique ou triée par dernière fois cuisinée. Elle ouvre la **fiche** d'une recette et la fiche vierge pour **ajouter une recette**.
- **Foyer** : ce qui appartient au foyer et bouge peu : les produits basiques, le garde-manger, les enseignes, les personnes du foyer (déclarées dans la configuration de l'application, voir `architecture.md`).

Aucune page de suggestions : la bibliothèque se trie par dernière fois cuisinée. Aucune semaine : le menu est un en-cours qu'on renouvelle quand on a le temps.

### Navigation

Les quatre pages, dans cet ordre : Au menu, Courses, Recettes, Foyer. Au téléphone, une barre d'onglets en bas, à portée de pouce, sans entrée « Plus ». À l'ordinateur, une barre fine en haut : le nom de l'application, les quatre pages ; toute la largeur reste au contenu (les enseignes côte à côte, la fiche ouverte à côté de la bibliothèque).

### Un plat cuisiné

Dans Au menu, un geste « Cuisinée » pose sur le plat le tampon du jour. Le plat quitte les plats à cuisiner et passe en tête des plats cuisinés ; au-delà des 6 derniers, il ne reste que dans l'historique.

### Le menu et la liste

Mettre un plat au menu ajoute ses ingrédients à la liste de courses, sauf ceux du garde-manger et ceux déjà à prendre. Le retirer du menu retire ses ingrédients encore à prendre, s'ils ne servent à aucun autre plat ; les articles déjà pris restent. Marquer un plat cuisiné ne touche pas la liste. « Ajouter les basiques » ajoute les produits basiques qui ne sont pas déjà à prendre. Ajouter un ingrédient au garde-manger le retire aussitôt de la liste s'il y est à prendre ; le retirer du garde-manger le remet dans la liste s'il sert à un plat au menu. « Retirer les articles pris » vide la liste de ce qui a été acheté et garde le reste.

### Gestes

Les mêmes au téléphone et à l'ordinateur, tous par des boutons visibles : ni balayage ni appui long.

- **Mettre une recette au menu** : sur sa fiche rangée, un bouton rond « + » (« Ajouter au menu »), sous le pouce, à droite. Une fois la recette ajoutée, il devient « ✓ » (« Retirer du menu ») et la fiche rangée porte le tampon « Au menu » ; le retoucher retire la recette.
- **Marquer un plat cuisiné** : sur sa fiche posée, un bouton rond « Cuisinée » pose le tampon du jour ; le plat passe avec les plats cuisinés.
- **Retirer un plat du menu** : sur sa fiche ouverte, « Retirer du menu » ; ou depuis sa fiche rangée, par le bouton « ✓ ».
- **Enlever un tampon** : la petite croix du tampon, au survol, sur n'importe quel tampon daté (libellé accessible « Enlever le tampon du 12 nov. »). Si c'était le dernier tampon du plat et qu'il compte parmi les 6 derniers plats cuisinés, le plat revient avec les plats à cuisiner ; sinon, seule la date disparaît. Le bouton « Enlever le tampon du 12 nov. » des wireframes est retiré.
- **Remettre un plat au menu** : depuis l'historique, par le bouton « + » de sa fiche rangée, ou depuis sa fiche ouverte.
- **Ouvrir une recette** : toucher sa fiche, rangée ou posée, ailleurs que sur son bouton.
- **Prendre un article** : toucher sa ligne, n'importe où sauf sur sa poignée ; le retoucher le reprend.
- **Changer l'enseigne d'un article** : à l'ordinateur, une poignée à gauche de la ligne, visible au survol et au focus ; la ligne se lève et se dépose sur une autre feuille, qui se marque d'un contour. Au téléphone, un article à répartir porte « Choisir l'enseigne », qui ouvre en place la liste des enseignes ; à l'ordinateur, la répartition se fait au glisser-déposer seulement, sans alternative au clavier (décision de la personne, étape 12). L'enseigne choisie est retenue pour les fois suivantes : l'article rejoint « ce qu'on y achète » dans Foyer, où l'on corrige une répartition au téléphone.

### Confirmations

Trois actions se confirment : supprimer une recette, retirer les articles pris et supprimer une enseigne. La confirmation se fait en place, sans boîte de dialogue ni feuille par-dessus la page : le bouton touché laisse place, au même endroit, à une phrase qui dit ce qui va se passer et à deux boutons, l'action nommée en entier et « Garder » ou « Annuler ». Sur la fiche ouverte, la confirmation s'ouvre sous la barre du haut. Le focus va sur la phrase ; Échap ou « Garder » referment la confirmation sans rien changer.

### Zones, page par page

Les numéros sont ceux de la planche de zoning, les mêmes au téléphone et à l'ordinateur ; la planche n'a pas été retouchée après l'abandon de la semaine, et les zones devenues inutiles gardent leur numéro, retiré. La zone 0 est partout la navigation. Le téléphone garde l'action principale en bas, au-dessus de la barre d'onglets ; l'ordinateur la place en haut à droite du contenu.

- **Au menu** (« Cette semaine » au zoning) : 1 en-tête (titre, « 4 à cuisiner ») ; 4 plats à cuisiner, posés sans ordre, chacun ouvre sa fiche et reçoit le geste « Cuisinée » ; 5 les 6 derniers plats cuisinés, tamponnés de leur date, et « Tout l'historique », le seul accès à l'historique ; 7 « Ajouter des plats » (principal, mène à Recettes) ; 8 à l'ordinateur, la fiche du plat ouverte à côté. Retirées : 2 (le bouton de l'historique, en haut), 3 (l'indication de 7 à 10 plats) et 6 (« Nouvelle semaine »).
- **Historique** (« Semaines passées » au zoning) : 1 retour ; 2 en-tête (titre, nombre de plats cuisinés) ; 3 les plats cuisinés, les plus récents d'abord, en fiches rangées sous un onglet par mois, chacune avec sa date et le bouton « + » ; 4 à l'ordinateur, la fiche du plat touché ouverte à côté, comme dans Recettes. Retirée : 5 (« Reprendre cette semaine »).
- **Courses** : 1 en-tête (titre, « 4 sur 47 », « Retirer les articles pris », confirmé dans la page) ; 2 au téléphone, onglets des enseignes ; 3 feuille de l'enseigne, une enseigne à la fois au téléphone, toutes côte à côte à l'ordinateur ; 4 ajouter un article et « Ajouter les basiques » ; 5 à l'ordinateur, feuille « À répartir », selon les cas (au téléphone, c'est le dernier onglet) ; 6 garde-manger, en bas de la liste.
- **Recettes** : 1 en-tête (titre, nombre de recettes) ; 2 recherche (nom ou ingrédient) ; 3 tri (ordre alphabétique, ou dernière fois cuisinée, les plus anciennes d'abord) ; 4 bibliothèque (intercalaires et rangées, ajout au menu d'un geste) ; 5 au téléphone, index A–Z sur le bord, sauf avec le tri par dernière fois cuisinée ; 6 « Ajouter une recette » (principal) ; 7 à l'ordinateur, la fiche ouverte à côté ; elle reste ouverte quand une recherche la retire de la liste (aucune fiche rangée n'est alors marquée) ; sans recette ouverte, la zone laisse voir la table nue.
- **Fiche d'une recette** : 1 barre du haut (retour ou fermer, modifier, supprimer avec confirmation dans la page) ; 2 pastille ; 3 nom ; 4 ingrédients (douze lignes tiennent sur un téléphone avec les tampons) ; 5 « Cuisinée » et ses tampons datés, autant que l'écran en montre, absent si la recette n'a jamais été cuisinée ; 6 action du menu (« Ajouter au menu » ; au menu, « Cuisinée » et « Retirer du menu » ). Au téléphone, plein écran, les actions sous les tampons, dans le flux de la fiche (plus collées en bas : elles recouvraient la fiche) ; à l'ordinateur, à côté de la bibliothèque, les actions à droite de la barre du haut, ou dessous quand la place manque. Les tampons s'enlèvent par leur croix.
- **Ajouter une recette** : la fiche vierge, sans import. Le même écran sert à modifier une recette, rempli, sous le titre « Modifier la recette ». 1 annuler (sans confirmation : la saisie est perdue) ; 2 nom ; 3 ingrédients (une recette sans ingrédient est permise), un par ligne (une liste collée avec des virgules se découpe seule), sans texte d'aide ; 4 « Enregistrer ».
- **Foyer** : 1 en-tête (titre ; le nom du foyer est retiré au prototype assemblé : les personnes suffisent) ; 2 produits basiques ; 3 garde-manger, en deux feuilles côte à côte, « Sec » et « Frais » (12 décembre 2026) ; 4 enseignes, dans l'ordre où on les parcourt (supprimer une enseigne se confirme dans la page) ; 5 personnes du foyer, toutes celles de la configuration de l'application, et « Se déconnecter » (au prototype assemblé, en haut à droite de l'en-tête, avec un avatar en tache).

**États vides.** Au menu sans plat : une ligne et « Ajouter des plats » ; les plats cuisinés restent. Recettes d'un nouveau foyer : une ligne et « Ajouter une recette ». Courses vide : une ligne, « Ajouter les basiques » et un lien vers Recettes. Historique sans plat cuisiné : une ligne.

### Tranché au prototype assemblé (étape 12)

Prototype : `prototype/assemble/`, les pages des wireframes assemblées avec le design system importé tel quel (lien `ds` vers `design-system/`). Les planches du zoning et des wireframes restent figées ; les écarts sont notés ici.

- **Crochets des composants** (ajoutés au design system) : `data-cle` sur la racine d'un composant (recette, article, enseigne), `data-action` sur ses boutons internes (« ouvrir », « ajouter-menu », « cuisinee »…). En React, ce seront des props de rappel. Ajoutés aussi : un préfixe d'identifiant stable pour la fiche vierge (le focus survit à un nouveau rendu), une entrée sans action pour les personnes du foyer.
- **Halo de la fiche ouverte** : le papier de la fiche passe sur un pseudo-élément, le halo dessous ; sans cela, l'animation de sortie faisait passer le halo par-dessus le papier.
- **Ouvrir une autre page** referme la fiche ouverte et la saisie en cours.
- **Quand une fiche est ouverte**, les taches à fond perdu de l'écran prennent les encres de son halo.
- **Courses à l'ordinateur** : toutes les enseignes ont leur feuille, même vide, pour qu'on puisse y glisser un article ; « Choisir l'enseigne » n'y existe plus. Glisser un article vers « À répartir » ne fait rien. Au téléphone, l'article saisi sur la ligne d'ajout d'une enseigne y est rattaché.
- **Onglets des enseignes au téléphone** : la rangée tient dans la largeur de la feuille, sans déborder de chaque côté ; elle défile de côté et l'onglet choisi vient en première position (aussi loin que la rangée défile).
- **Index A–Z** : une marge le sépare des fiches rangées.
- **Un nouveau produit basique** rejoint aussi la liste de courses, à son enseigne ou « À répartir ».
- **Fiche ouverte** : actions dans le flux au téléphone, sous les tampons ; à l'ordinateur, elles passent sous la barre du haut quand la place manque (au lieu de recouvrir les icônes). Ajouté au design system.
- **Tampon** : une croix au survol l'enlève (composant `tampon`, option `retirer`). Ajouté au design system.
- **Fiche ouverte à l'ordinateur** : elle reste en vue ; plus longue que l'écran, elle défile avec la page et se fixe quand son bas arrive en vue (son halo n'est jamais coupé). Son halo passe sous la liste de gauche.
- **Personnes du foyer** : chacune avec un avatar en tache d'encre tiré de son prénom (comme une pastille), et « Se déconnecter » en bouton à icône seule. À l'ordinateur, en haut à droite de Foyer, sur la table unie : les taches de cet écran passent à mi-hauteur du bord droit (lieu « droite », ajouté au design system). Au téléphone, sous le titre ; la tache reste en face. Le foyer n'a plus de nom. Composant `personne` ajouté au design system.
- **Ajouter un article à l'ordinateur** : le champ seul, Entrée ajoute ; plus de bouton « Ajouter ».
- **Confirmation brève** : en bas à droite à l'ordinateur, au-dessus du bouton principal et de la navigation au téléphone.
- **Prendre un article** : le trait se trace d'abord, les compteurs suivent juste après.

### Tranché au cadrage technique (étape 9)

Décisions techniques qui touchent l'interface (détail dans `architecture.md`). Les planches restent figées. Les trois textes nouveaux (geste refusé, recette introuvable, aucun foyer) ont été validés à la clôture de l'étape.

- **Modifications simultanées** : tout ce qu'une autre personne du foyer change arrive en direct, sans rechargement. Une saisie ouverte (fiche vierge) n'est jamais écrasée : si la recette est modifiée ou supprimée sur un autre appareil pendant la saisie, un avertissement s'affiche en haut de la fiche vierge, « Modifiée sur un autre appareil. » ou « Supprimée sur un autre appareil. » ; « Enregistrer » garde la version saisie (une recette supprimée est alors recréée). Deux personnes qui rayent le même article ne l'annulent pas.
- **Personnes du foyer** : toutes celles que déclare la configuration de l'application, même avant leur première visite.
- **Un geste s'affiche tout de suite**, avant la réponse du serveur. S'il est refusé, l'écran revient en arrière et un message d'erreur s'affiche : « Le changement n'a pas été enregistré. Merci de réessayer. » (« La recette n'a pas été enregistrée. Merci de réessayer. » reste pour la fiche vierge).
- **Adresses** : chaque page, l'historique, la fiche d'une recette et la fiche vierge ont leur adresse ; le retour du téléphone ferme la fiche. Une adresse de recette inconnue montre une ligne, « Recette introuvable », et un lien vers Recettes.
- **Aucun foyer** : une personne connectée par Authelia mais rattachée à aucun foyer voit une ligne, « Aucun foyer », et « Se déconnecter ».

### Tranché en codant la refonte (22 novembre 2026)

- **Fiche vierge** : une ligne d'avertissement sous la barre, pour « Modifiée sur un autre appareil. » et « Supprimée sur un autre appareil. » (option `avertissement` de `ficheVierge`, zone `confirmation` de la grille). Ajouté au design system.
- **Police** : servie par l'application (paquet Fontsource, famille « Bricolage Grotesque Variable ») ; `--police` nomme les deux familles, celle de Google Fonts d'abord pour le catalogue et le prototype.
- **Jetons** : `npm run jetons` vérifie aussi `app/src` (couleurs, polices et tailles de texte ; les longueurs de mise en page y restent permises).
- **Écran d'erreur de chargement** : le titre « Cambuse », un message d'erreur « Le foyer n'a pas pu être chargé. Merci de réessayer. » et « Réessayer » (proposé, à valider). L'écran « Aucun foyer » garde le même titre au-dessus de sa ligne.
- **Changement d'adresse** : le titre du document suit l'écran (« Recettes · Cambuse ») et le focus va sur le titre de l'écran ; au téléphone, l'écran revient en haut.
- **Se déconnecter** n'apparaît que si l'adresse de déconnexion d'Authelia est configurée.

### Retours de recette en local (décembre 2026)

- **Titre de la fiche ouverte** : la fin du nom était rognée (la coupe à trois lignes masquait l'interlettrage négatif et le décalage d'encre de la dernière lettre). Un petit retrait en fin de boîte (`--espace-4`) dans `fiche.css`.
- **Ordre des enseignes** : dans Foyer, à l'ordinateur, une enseigne se glisse par sa poignée (visible au survol et au focus) ; la liste se réordonne sous la main, sa place laissée en creux, et l'enseigne se pose au lâcher (geste `placer-enseigne`). Au téléphone et au clavier, « Monter » et « Descendre » dans l'enseigne ouverte. Courses suit cet ordre (onglets au téléphone, feuilles à l'ordinateur). `ligneEntree` accepte l'état `trou` ou `leve`. Ajouté au design system.
- **Garde-manger sur la fiche ouverte** : les ingrédients déjà au garde-manger sont surlignés en vert léger (jeton `--couleur-surligneur-garde`, option `garde` de `ligneIngredient` et `ficheOuverte`). Ajouté au design system.
- **Garde-manger et liste de courses** : ajouter un ingrédient au garde-manger le retire aussitôt de la liste s'il y est à prendre, quelle que soit son origine (plat, basique, ajout à la main) ; un article déjà pris reste. Le retirer du garde-manger le remet dans la liste s'il sert à un plat au menu.
- **Un article pour plusieurs plats** : « (x2) », « (x3) »… à l'encre pâle, juste après le nom, quand l'article sert à 2 plats au menu ou plus ; rien pour un seul. Un basique ou un ajout à la main ne compte pas en plus (la crème d'un basique et d'un plat : rien). Les lecteurs d'écran entendent « pour 2 plats ». Option `nombre` de `ligneArticle`, classe `ligne-nombre`. Ajouté au design system.
- **Garde-manger en deux rayons** : dans Foyer, sous l'étiquette « Garde-manger », deux feuilles côte à côte, au téléphone comme à l'ordinateur : « Sec » et « Frais », chacune avec son compte et sa ligne d'ajout (« Ajouter au sec », « Ajouter au frais »). Le comportement ne change pas (retiré de la liste, surligné sur la fiche, signalé dans Courses). Saisir dans l'autre rayon un produit déjà au garde-manger l'y déplace ; à l'ordinateur, on le glisse aussi d'un rayon à l'autre par sa poignée (visible au survol et au focus), la feuille d'arrivée se marque d'un contour et sa place reste en creux. À l'ordinateur, les quatre feuilles de Foyer tiennent sur une même ligne : produits basiques, sec, frais, enseignes ; l'étiquette « Garde-manger » coiffe les deux rayons. Dans ces colonnes étroites, un nom se coupe d'abord après une barre (« Naturalia/ Biocoop » : `typo` y place une coupure invisible), au milieu d'un mot seulement s'il le faut.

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

Au design system (étape 10) :

- **L'identifiant de la recette dans le calcul de la pastille**, pour que deux recettes aux mêmes ingrédients (ou sans ingrédient) restent distinctes, et **l'air de famille** (l'encre principale votée par les ingrédients) : la pastille reste calculée à partir des seuls ingrédients.
- **« Ma liste »** : le nom actuel des plats choisis, remplacé par « Cette semaine » pour ne pas avoir deux listes à côté de la liste de courses.

Aux wireframes (étape 8) :

- **Les favoris** (l'étoile sur la fiche, le filtre « Favorites » de la bibliothèque) : l'historique et les tampons datés disent assez quelles recettes reviennent.
- **Les textes d'aide** (« Un par ligne, ou séparés par des virgules. » sous les ingrédients) : l'application doit se comprendre d'elle-même.
- **Le bouton de l'historique** en haut d'Au menu : « Tout l'historique », sous les derniers plats cuisinés, suffit.
- **La semaine** (« Cette semaine », « Nouvelle semaine », les semaines passées, le tampon « Sem. du 9 nov. », l'indication de 7 à 10 plats) : remplacée par un menu continu, « Au menu », des plats cuisinés datés au jour et une liste de courses qu'on vide des articles pris après les courses.
- **La mention « chaque semaine »** à côté d'un produit récurrent : le surligneur jaune marque seul un produit basique.

Sur le prototype de la piste (étape 6, planche https://claude.ai/artifact/9e6iUCBqz1je56St8J5gah) :

- **Les palettes « Fluo »** (la même encre bleue, des encres d'ambiance fluorescentes, un tampon framboise), **« Sapin »** (une encre vert sapin, un tampon brique) **et « Bordeaux »** (une encre bordeaux, un tampon bleu) : « Imprimé » est gardée.
- **Les polices Archivo, Anybody et Mona Sans** : Bricolage Grotesque est gardée. Anybody avait le plus de caractère, mais ses lignes secondaires passaient sur deux lignes dans les rangées.
- **Le décalage orange** (léger, le point de départ, ou marqué) **et le jaune marqué** : le rose léger est retenu.
- **Les coins légers, arrondis et très arrondis** (ceux des pistes et de la première version de ces guidelines) : le papier a des coins nets, pour coller à l'idée d'un papier.
- **La case à cocher d'interface** (carrée aux coins arrondis, pleine une fois cochée, l'article barré) : jugée peu fidèle au geste du papier et du crayon. Remplacée par le trait seul.
- **La coche dans la marge** (une marge rose de cahier), **la puce du carnet** (un point barré d'une croix) **et la case dessinée à la main** : le trait est retenu, sans rien devant l'article.
- **Le halo dans l'en-tête** (le point de départ, qui défilait avec la page), **les taches sous le papier** (semées sur toute la table) **et le lavis** (toute la table teintée) : les taches à fond perdu sont retenues.
