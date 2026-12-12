/* ==========================================================================
   Composants : une fonction par composant (ses props, son HTML).
   Chacune deviendra un composant React qui produit le même HTML : mêmes
   classes, mêmes attributs d'état (data-position, data-variante, data-etat,
   aria-*). Les fonctions ne posent aucune valeur : couleurs, tailles et
   espaces viennent des feuilles de styles/composants/.

   Six composants (DESIGN.md, Components) : fiche, feuille, ligne, bouton,
   champ, navigation. Leurs parties : pastille, tampon, onglet. L'ambiance :
   taches à fond perdu et halo. Et quelques assemblages des états communs :
   message, confirmation en place, vide, chargement.

   data-apercu="survol|appui|focus" force un état d'interaction : réservé
   au catalogue, jamais posé par l'application.

   Les crochets pour l'application (ajoutés en assemblant, étape 12) :
   cle → data-cle sur la racine du composant (l'identifiant de la recette,
   de l'article, de l'enseigne…) ; chaque bouton interne porte data-action
   (« ouvrir », « ajouter-menu », « cuisinee »…). En React, ce seront des
   props de rappel (onOuvrir, onAjouterAuMenu…).
   ========================================================================== */

import { icone } from "./icones.js";
import { tiragePastille, encresHalo, hacher, tirage } from "./pastille.js";
import { dateCourte, derniereFois, enleverTampon, typo } from "./formats.js";

/* --------------------------------------------------------------------------
   Matière des encres : le flou et le grain sont des filtres SVG, en unités
   de la boîte de dessin (ils suivent la taille). CSS ne sait pas les écrire :
   c'est la seule matière qui ne vit pas dans tokens.css.
   -------------------------------------------------------------------------- */
export const MATIERE = {
  pastille: { flou: 5, grain: 0.9, deplacement: 13, boite: 100 },
  halo: { flou: 34, grain: 0.75, deplacement: 34, boite: 400 },
  tache: { flou: 30, grain: 0.75, deplacement: 30, boite: 300 },
};

/* ---------- Outils ---------- */
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
export const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ESC[c]);
/** Un texte affiché : échappé, avec les espaces insécables du français. */
const t = (s) => esc(typo(s ?? ""));
const attr = (nom, valeur) => (valeur === undefined || valeur === null || valeur === false ? "" : valeur === true ? ` ${nom}` : ` ${nom}="${esc(valeur)}"`);
const apercu = (a) => attr("data-apercu", a);
let compteur = 0;
/** Un identifiant unique (en React : useId). */
export const idUnique = (prefixe = "cambuse") => `${prefixe}-${(++compteur).toString(36)}`;

function filtreEncre(id, m, graine) {
  return `<filter id="${id}" x="-40%" y="-40%" width="180%" height="180%" color-interpolation-filters="sRGB">`
    + `<feGaussianBlur in="SourceGraphic" stdDeviation="${m.flou}" result="flou"/>`
    + `<feTurbulence type="fractalNoise" baseFrequency="${m.grain}" numOctaves="2" seed="${graine}" result="bruit"/>`
    + `<feDisplacementMap in="flou" in2="bruit" scale="${m.deplacement}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
}
const rond = (c, couleur) => `<circle cx="${c.cx.toFixed(1)}" cy="${c.cy.toFixed(1)}" r="${c.r.toFixed(1)}" style="fill: var(--couleur-${couleur})"/>`;

/* ==========================================================================
   BOUTON : principal, secondaire, lien, icône seule ; puce et segment
   ========================================================================== */

/**
 * @param {object} p
 * @param {string} p.libelle
 * @param {"principal"|"secondaire"|"lien"|"puce"} [p.variante="secondaire"]
 * @param {string} [p.icone]           nom d'une icône de js/icones.js
 * @param {"petit"|"mini"} [p.taille]
 * @param {boolean} [p.pleine]         toute la largeur (téléphone)
 * @param {boolean} [p.desactive]      aria-disabled : reste atteignable au clavier
 * @param {boolean} [p.enCours]        attend le serveur : désactivé, libellé au présent
 * @param {boolean} [p.presse]         puce choisie (aria-pressed)
 * @param {string} [p.apercu]
 */
export function bouton({ libelle, variante = "secondaire", icone: ic, taille, pleine, desactive, enCours, presse, apercu: a, attributs = "", type = "button" }) {
  return `<button type="${type}" class="bouton" data-variante="${variante}"${attr("data-taille", taille)}${attr("data-largeur", pleine && "pleine")}`
    + `${attr("data-etat", enCours && "en-cours")}${attr("aria-disabled", (desactive || enCours) && "true")}${presse !== undefined ? attr("aria-pressed", String(!!presse)) : ""}${apercu(a)} ${attributs}>`
    + `${ic ? icone(ic, { taille: taille ? "petite" : undefined }) : ""}<span class="bouton-libelle">${t(libelle)}</span></button>`;
}

/**
 * Bouton rond à icône seule, avec un libellé accessible.
 * @param {object} p
 * @param {string} p.icone
 * @param {string} p.libelle
 * @param {"contour"|"nu"|"plein"} [p.trait="contour"]
 * @param {boolean} [p.petit]  36 px visibles, 44 px de zone tactile
 */
export function boutonIcone({ icone: ic, libelle, trait = "contour", petit, desactive, apercu: a, attributs = "" }) {
  return `<button type="button" class="bouton" data-variante="icone" data-trait="${trait}"${attr("data-taille", petit && "petit")}`
    + `${attr("aria-disabled", desactive && "true")} aria-label="${esc(libelle)}" title="${esc(libelle)}"${apercu(a)} ${attributs}>${icone(ic, { taille: petit ? "petite" : undefined })}</button>`;
}

/** Le tri de la bibliothèque : deux choix, un actif. */
export function segment({ libelle, nom, options, actif, apercu: a }) {
  return `<div class="segment" role="radiogroup" aria-label="${esc(libelle)}"${apercu(a)}>`
    + options.map((o) => `<label class="segment-choix"><input class="masque" type="radio" name="${esc(nom)}" value="${esc(o.valeur)}"${attr("checked", o.valeur === actif)}><span>${t(o.texte)}</span></label>`).join("")
    + `</div>`;
}

/* ==========================================================================
   CHAMP : recherche, ajout, nom, zone des ingrédients
   ========================================================================== */

/**
 * @param {object} p
 * @param {string} p.id
 * @param {string} p.libelle
 * @param {boolean} [p.libelleMasque]  libellé pour les lecteurs d'écran seulement
 * @param {string} [p.icone]
 * @param {string} [p.valeur]
 * @param {string} [p.indication]      texte indicatif (placeholder), jamais une aide
 * @param {string} [p.erreur]          dit quoi faire, sous le champ
 * @param {boolean} [p.effacer]        une croix pour vider (recherche)
 */
export function champ({ id, libelle, libelleMasque, icone: ic, valeur = "", indication, erreur, effacer, type = "text", role, apercu: a }) {
  const idErreur = erreur ? `${id}-erreur` : null;
  return `<div class="champ"${attr("data-etat", erreur && "erreur")}${attr("role", role)}${apercu(a)}>`
    + `<label class="champ-libelle${libelleMasque ? " masque" : ""}" for="${esc(id)}">${t(libelle)}</label>`
    + `<div class="champ-boite">${ic ? icone(ic, { taille: "champ" }) : ""}`
    + `<input class="champ-saisie" id="${esc(id)}" type="${type}" value="${esc(valeur)}"${attr("placeholder", indication)} autocomplete="off"${attr("aria-invalid", erreur && "true")}${attr("aria-describedby", idErreur)}>`
    + `${effacer && valeur ? boutonIcone({ icone: "fermer", libelle: "Effacer la recherche", trait: "nu", petit: true, attributs: 'data-action="effacer"' }) : ""}</div>`
    + `${erreur ? `<p class="champ-erreur" id="${idErreur}">${icone("erreur", { taille: "petite" })}<span>${t(erreur)}</span></p>` : ""}</div>`;
}

/** La saisie des ingrédients : un par ligne, sur des filets, sans texte d'aide. */
export function zoneIngredients({ id, libelle = "Ingrédients", ingredients = [], lignes = 6, apercu: a }) {
  const n = Math.max(ingredients.length + 1, lignes);
  return `<div class="champ" data-forme="zone"${apercu(a)}><label class="champ-libelle" for="${esc(id)}">${t(libelle)}</label>`
    + `<textarea class="champ-saisie" id="${esc(id)}" rows="${n}" spellcheck="false">${esc(ingredients.join("\n"))}</textarea></div>`;
}

/* ==========================================================================
   PARTIES : pastille, tampon, onglet
   ========================================================================== */

/**
 * La tache d'encre d'une recette, calculée à partir de ses ingrédients.
 * @param {object} p
 * @param {string[]} p.ingredients
 * @param {"rangee"|"posee"|"petite"|"ouverte"|"avatar"} [p.taille="rangee"]
 */
export function pastille({ ingredients = [], taille = "rangee" }) {
  const p = tiragePastille(ingredients);
  const id = idUnique("pastille");
  return `<svg class="pastille" data-taille="${taille}" viewBox="0 0 100 100" aria-hidden="true" focusable="false">`
    + `<defs>${filtreEncre(id, MATIERE.pastille, p.grain)}</defs>`
    + `<g filter="url(#${id})">${rond(p.grand, `pastille-${p.encreGrand}`)}${rond(p.petit, `pastille-${p.encrePetit}`)}</g></svg>`;
}

/**
 * Le tampon : une date (« 12 nov. ») ou « Au menu ». Légèrement penché.
 * @param {object} p
 * @param {string} p.texte
 * @param {number} [p.angle=0]     0 à 5 : --angle-tampon-0 … 5
 * @param {boolean} [p.petit]      dans une fiche rangée
 * @param {boolean} [p.nouveau]    il vient d'être posé : il se pose avec un petit mouvement, une fois
 * @param {string} [p.retirer]     libellé de la petite croix qui l'enlève (« Enlever le tampon du 12 nov. ») ;
 *                                 elle s'affiche au survol et au focus, data-action="enlever-tampon"
 * @param {string} [p.valeur]      data-valeur de la croix (la date du tampon)
 */
export function tampon({ texte, angle = 0, petit, nouveau, retirer, valeur }) {
  const t0 = `<span class="tampon" data-angle="${((angle % 6) + 6) % 6}"${attr("data-taille", petit && "petit")}${attr("data-nouveau", nouveau)}>${t(texte)}</span>`;
  if (!retirer) return t0;
  return `<span class="tampon-groupe">${t0}<button type="button" class="tampon-retirer" data-action="enlever-tampon"${attr("data-valeur", valeur)} aria-label="${esc(retirer)}" title="${esc(retirer)}">${icone("fermer", { taille: "mini" })}</button></span>`;
}

/** Le tampon d'un jour où le plat a été cuisiné ; retirable : la croix au survol l'enlève. */
export const tamponDate = ({ date, aujourdhui, angle, petit, nouveau, retirable }) => tampon({
  texte: dateCourte(date, aujourdhui), angle: angle ?? hacher(date) % 6, petit, nouveau,
  retirer: retirable ? enleverTampon(date, aujourdhui) : undefined, valeur: retirable ? date : undefined,
});

/**
 * L'onglet : une lettre de la boîte, une enseigne (avec son nombre d'articles), « À répartir ».
 * @param {object} p
 * @param {string} p.texte
 * @param {number} [p.compte]
 * @param {1|2|3|4|5|6} [p.teinte] une des six encres d'ambiance ; une enseigne garde toujours la sienne
 * @param {"lettre"|"enseigne"|"repartir"} [p.forme="enseigne"]
 * @param {boolean} [p.actif]      prend le papier de la feuille qu'il ouvre
 * @param {"tab"|"titre"} [p.role="titre"]
 */
export function onglet({ texte, compte, teinte, forme = "enseigne", actif, role = "titre", id, cle, apercu: a }) {
  const contenu = `<span class="onglet-texte">${t(texte)}</span>${compte !== undefined ? `<span class="onglet-compte">${compte}</span>` : ""}`;
  const commun = ` class="onglet" data-forme="${forme}"${attr("data-teinte", teinte)}${attr("id", id)}${attr("data-cle", cle)}${apercu(a)}`;
  if (role === "tab") return `<button type="button" role="tab" data-action="onglet"${commun} aria-selected="${!!actif}"${actif ? "" : ' tabindex="-1"'}>${contenu}</button>`;
  return `<h2${commun}${attr("data-actif", actif)}>${contenu}</h2>`;
}

/** Les onglets des enseignes au téléphone : une enseigne à la fois. */
export function onglets({ libelle = "Enseignes", liste }) {
  return `<div class="onglets" role="tablist" aria-label="${esc(libelle)}">${liste.map((o) => onglet({ ...o, role: "tab" })).join("")}</div>`;
}

/**
 * Une personne du foyer : un avatar en tache d'encre, tiré de son prénom (comme une pastille), et son prénom.
 * @param {object} p
 * @param {string} p.nom
 * @param {boolean} [p.nomMasque]  le prénom pour les lecteurs d'écran seulement
 */
export function personne({ nom, nomMasque }) {
  return `<span class="personne">${pastille({ ingredients: [`personne ${nom}`], taille: "avatar" })}<span class="personne-nom${nomMasque ? " masque" : ""}">${t(nom)}</span></span>`;
}

/* ==========================================================================
   FICHE : rangée, posée, posée petite, ouverte, vierge
   Une recette : { id, nom, ingredients, derniere (date), auMenu, tampons }
   ========================================================================== */

const ouvrir = (nom, idNom) => `<h3 class="fiche-nom"${attr("id", idNom)}><button type="button" class="fiche-ouvrir" data-action="ouvrir">${t(nom)}</button></h3>`;

/**
 * Dans la bibliothèque (Recettes) et l'historique.
 * @param {object} p
 * @param {object} p.recette
 * @param {string} [p.aujourdhui]
 * @param {boolean} [p.tri]        tri par dernière fois cuisinée
 * @param {string} [p.avec]        ingrédient trouvé par la recherche
 * @param {string} [p.meta]        ligne pâle imposée (historique : « Cuisinée le 12 oct. »)
 * @param {boolean} [p.ouverte]    sa fiche est ouverte à côté (ordinateur)
 */
export function ficheRangee({ recette: r, aujourdhui, tri, avec, meta, ouverte, apercu: a }) {
  const cle = r.id;
  const ligne = avec ? `Avec <strong>${t(avec)}</strong>` : t(meta ?? derniereFois(r.derniere, { aujourdhui, tri, auMenu: r.auMenu }));
  const action = r.auMenu
    ? boutonIcone({ icone: "coche", libelle: "Retirer du menu", trait: "plein", attributs: 'data-action="retirer-menu"' })
    : boutonIcone({ icone: "plus", libelle: "Ajouter au menu", attributs: 'data-action="ajouter-menu"' });
  return `<article class="fiche" data-position="rangee"${attr("data-cle", cle)}${attr("data-etat", r.auMenu && "au-menu")}${attr("aria-current", ouverte && "true")}${apercu(a)}>`
    + pastille({ ingredients: r.ingredients, taille: "rangee" })
    + `<div class="fiche-texte">${ouvrir(r.nom)}<p class="fiche-meta">${r.auMenu ? tampon({ texte: "Au menu", angle: 1, petit: true }) : ""}<span>${ligne}</span></p></div>`
    + action + `</article>`;
}

/**
 * Sur la table (Au menu). Petite : un plat cuisiné, tamponné de sa date.
 * @param {object} p
 * @param {object} p.recette
 * @param {boolean} [p.petite]
 * @param {string} [p.date]        la date du tampon (petite)
 * @param {boolean} [p.nouveau]    le tampon vient d'être posé
 * @param {boolean} [p.ouverte]
 */
export function fichePosee({ recette: r, petite, date, aujourdhui, nouveau, ouverte, angle, apercu: a }) {
  if (petite) {
    return `<article class="fiche" data-position="posee" data-taille="petite" data-etat="cuisinee"${attr("data-cle", r.id)}${attr("aria-current", ouverte && "true")}${apercu(a)}>`
      + pastille({ ingredients: r.ingredients, taille: "petite" })
      + `<div class="fiche-texte">${ouvrir(r.nom)}${tamponDate({ date, aujourdhui, angle, nouveau, retirable: true })}</div></article>`;
  }
  return `<article class="fiche" data-position="posee"${attr("data-cle", r.id)}${attr("aria-current", ouverte && "true")}${apercu(a)}>`
    + `<div class="fiche-tete">${pastille({ ingredients: r.ingredients, taille: "posee" })}${boutonIcone({ icone: "tampon", libelle: `Cuisinée : ${r.nom}`, attributs: 'data-action="cuisinee"' })}</div>`
    + ouvrir(r.nom) + `</article>`;
}

/** Une ligne d'ingrédient : un nom sur son filet, sans action. garde : déjà au garde-manger, surligné au vert. */
export const ligneIngredient = ({ nom, garde }) => garde
  ? `<li class="ligne" data-variante="ingredient" data-garde><span class="ligne-mot">${t(nom)}<span class="masque">, au garde-manger</span></span></li>`
  : `<li class="ligne" data-variante="ingredient">${t(nom)}</li>`;

function actionsMenu(statut) {
  /* « cuite » (parmi les derniers plats cuisinés) : comme « hors » ; le tampon s'enlève par sa croix */
  if (statut === "hors" || statut === "cuite") return bouton({ libelle: "Ajouter au menu", variante: "principal", icone: "plus", pleine: true, attributs: 'data-action="ajouter-menu"' });
  return `<div class="fiche-boutons">${bouton({ libelle: "Cuisinée", variante: "principal", icone: "tampon", attributs: 'data-action="cuisinee"' })}${bouton({ libelle: "Retirer du menu", attributs: 'data-action="retirer-menu"' })}</div>`;
}

/**
 * La recette en main : plein écran au téléphone, à côté de la liste à l'ordinateur.
 * @param {object} p
 * @param {object} p.recette            avec ses tampons (dates, les plus récentes d'abord)
 * @param {"menu"|"hors"|"cuite"} p.statut   « cuite » : parmi les derniers plats cuisinés
 * @param {number} [p.maxTampons]       autant que l'écran en montre
 * @param {boolean} [p.nouveau]         le premier tampon vient d'être posé
 * @param {string} [p.confirmation]     HTML d'une confirmation en place, sous la barre
 * @param {boolean} [p.halo=true]
 * @param {"sortie"|"retour"} [p.mouvement]
 * @param {string[]} [p.garde]          ses ingrédients déjà au garde-manger (surlignés au vert)
 */
export function ficheOuverte({ recette: r, statut = "menu", aujourdhui, maxTampons = 6, nouveau, confirmation: conf, halo: avecHalo = true, mouvement, garde = [] }) {
  const idNom = idUnique("recette");
  const tampons = (r.tampons || []).slice(0, maxTampons);
  return `<article class="fiche" data-position="ouverte"${attr("data-cle", r.id)} aria-labelledby="${idNom}"${attr("data-mouvement", mouvement)}>`
    + (avecHalo ? halo({ ingredients: r.ingredients }) : "")
    + `<div class="fiche-barre">`
    + `<span data-seulement="telephone">${boutonIcone({ icone: "retour", libelle: "Retour", trait: "nu", attributs: 'data-action="fermer"' })}</span>`
    + `<span data-seulement="ordinateur">${boutonIcone({ icone: "fermer", libelle: "Fermer", trait: "nu", attributs: 'data-action="fermer"' })}</span>`
    + `<span class="fiche-outils">${boutonIcone({ icone: "crayon", libelle: "Modifier", trait: "nu", attributs: 'data-action="modifier"' })}${boutonIcone({ icone: "corbeille", libelle: "Supprimer", trait: "nu", attributs: 'data-action="supprimer"' })}</span></div>`
    + (conf ? `<div class="fiche-confirmation">${conf}</div>` : "")
    + `<header class="fiche-entete">${pastille({ ingredients: r.ingredients, taille: "ouverte" })}<h1 class="fiche-titre" id="${idNom}">${t(r.nom)}</h1></header>`
    + `<ul class="fiche-ingredients" role="list" aria-label="Ingrédients">${r.ingredients.map((nom) => ligneIngredient({ nom, garde: garde.includes(nom) })).join("")}</ul>`
    + (tampons.length ? `<section class="fiche-cuisinee" aria-label="Cuisinée"><h2 class="etiquette">Cuisinée</h2><div class="fiche-tampons">${tampons.map((date, i) => tamponDate({ date, aujourdhui, angle: i, nouveau: nouveau && i === 0, retirable: true })).join("")}</div></section>` : "")
    + `<div class="fiche-actions">${actionsMenu(statut)}</div></article>`;
}

/**
 * La saisie d'une recette, ou sa modification (titre « Modifier la recette »).
 * @param {object} p
 * @param {string} [p.titre="Ajouter une recette"]
 * @param {string} [p.nom]
 * @param {string[]} [p.ingredients]
 * @param {string} [p.erreurNom]
 * @param {"vierge"|"saisie"|"en-cours"|"echec"} [p.etat]
 * @param {string} [p.id]            préfixe stable des champs (le focus survit à un nouveau rendu)
 * @param {string} [p.avertissement] la recette a changé sur un autre appareil pendant la saisie
 *                                   (« Modifiée sur un autre appareil. ») : sous la barre, la saisie reste
 */
export function ficheVierge({ titre = "Ajouter une recette", nom = "", ingredients = [], erreurNom, etat = "saisie", cle, id: idFixe, avertissement }) {
  const id = idFixe ?? idUnique("saisie");
  const vierge = !nom && !ingredients.length;
  const enregistrer = etat === "en-cours"
    ? bouton({ libelle: "Enregistrement…", variante: "principal", enCours: true, pleine: true })
    : bouton({ libelle: etat === "echec" ? "Réessayer" : "Enregistrer", variante: "principal", desactive: vierge, pleine: true, type: "submit", attributs: 'data-action="enregistrer"' });
  return `<form class="fiche" data-position="vierge"${attr("data-cle", cle)} novalidate aria-labelledby="${id}-titre">`
    + `<div class="fiche-barre">${bouton({ libelle: "Annuler", variante: "lien", attributs: 'data-action="annuler"' })}<h1 class="fiche-barre-titre" id="${id}-titre">${t(titre)}</h1></div>`
    + (avertissement ? `<div class="fiche-confirmation">${message({ ton: "avertissement", texte: avertissement })}</div>` : "")
    + `<div class="fiche-saisie">${champ({ id: `${id}-nom`, libelle: "Nom", valeur: nom, erreur: erreurNom })}${zoneIngredients({ id: `${id}-ingredients`, ingredients })}</div>`
    + `<div class="fiche-actions">${etat === "echec" ? message({ ton: "erreur", texte: "La recette n'a pas été enregistrée. Merci de réessayer." }) : ""}${enregistrer}</div></form>`;
}

/* ==========================================================================
   FEUILLE et LIGNE
   ========================================================================== */

/**
 * Une feuille de lignes : une enseigne, une section du Foyer, « À répartir ».
 * @param {object} p
 * @param {string} [p.titre]        dans l'en-tête de la feuille (sans onglet)
 * @param {string} [p.compte]       « 3 sur 12 »
 * @param {object} [p.onglet]       { texte, compte, teinte, forme } : l'onglet porte le titre
 * @param {string} p.lignes         HTML des lignes
 * @param {boolean} [p.pointilles]  « À répartir »
 * @param {boolean} [p.cible]       une ligne glissée va s'y déposer
 */
export function feuille({ titre, compte, onglet: o, lignes = "", pointilles, cible, cle }) {
  const id = idUnique("feuille");
  const tete = titre ? `<h2 class="feuille-titre" id="${id}">${t(titre)}</h2>` : "";
  return `<section class="feuille"${attr("data-cle", cle)}${attr("data-forme", pointilles && "pointilles")}${attr("data-etat", cible && "cible")} aria-labelledby="${id}">`
    + (o ? onglet({ ...o, id }) : "")
    + `<div class="feuille-papier">${tete || compte ? `<header class="feuille-tete">${tete}${compte ? `<span class="feuille-compte">${t(compte)}</span>` : ""}</header>` : ""}`
    + `<ul class="feuille-lignes" role="list">${lignes}</ul></div></section>`;
}

/** Le trait qui barre : tracé à la main, un peu différent d'un article à l'autre. */
export function trait(graine) {
  const g = tirage(hacher(`trait|${graine}`));
  const j = (a) => (g() * 2 - 1) * a;
  const y0 = 6.3 + j(0.7), y1 = 3.9 + j(0.7);
  const f = (n) => n.toFixed(1);
  return `<svg class="ligne-trait" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true" focusable="false">`
    + `<path pathLength="1" d="M0 ${f(y0)} C${f(30 + j(8))} ${f(y0 - 0.8 + j(1))} ${f(70 + j(8))} ${f(y1 + 0.8 + j(1))} 100 ${f(y1)}"/></svg>`;
}

/**
 * Un article de la liste de courses. Toute la ligne se touche ; pour les
 * lecteurs d'écran, c'est une case à cocher. Un basique est surligné.
 * @param {object} p
 * @param {string} p.id
 * @param {string} p.nom
 * @param {boolean} [p.pris]
 * @param {boolean} [p.basique]
 * @param {boolean} [p.poignee]      ordinateur : glisser vers une autre enseigne
 * @param {"leve"|"trou"|"signal"} [p.etat]
 * @param {string} [p.droite]        HTML à droite (« Choisir l'enseigne »)
 * @param {number} [p.nombre]        le nombre de plats d'où vient l'article : « (x2) » à partir de 2
 */
export function ligneArticle({ id, nom, pris, basique, poignee, etat, droite, nombre, cle, apercu: a }) {
  const plusieurs = nombre >= 2;
  return `<li class="ligne" data-variante="article"${attr("data-cle", cle)}${attr("data-basique", basique)}${attr("data-etat", etat)}${apercu(a)}>`
    + (poignee ? `<button type="button" class="ligne-poignee" data-action="deplacer" draggable="true" aria-label="Déplacer ${esc(nom)}" title="Déplacer ${esc(nom)}">${icone("poignee", { taille: "petite" })}</button>` : "")
    + `<label class="ligne-cible" for="${esc(id)}"><input class="masque" type="checkbox" id="${esc(id)}"${attr("checked", pris)}>`
    + `<span class="ligne-mot">${t(nom)}${basique ? '<span class="masque">, basique</span>' : ""}${plusieurs ? `<span class="masque">, pour ${nombre} plats</span>` : ""}${trait(nom)}</span>`
    + `${plusieurs ? `<span class="ligne-nombre" aria-hidden="true">(x${nombre})</span>` : ""}</label>`
    + (droite ? `<span class="ligne-droite">${droite}</span>` : "") + `</li>`;
}

/**
 * Une entrée du Foyer : un produit basique, du garde-manger, une enseigne.
 * @param {object} p
 * @param {string} p.nom
 * @param {string} [p.meta]                 « 14 produits »
 * @param {"retirer"|"modifier"|"aucune"} [p.action="retirer"]  « aucune » : une entrée lue ailleurs (personnes du foyer)
 * @param {boolean} [p.poignee]             réordonner (ordinateur)
 * @param {"leve"|"trou"} [p.etat]          la ligne qu'on déplace : sa place laissée en creux
 */
export function ligneEntree({ nom, meta, action = "retirer", poignee, cle, etat, apercu: a }) {
  const b = action === "aucune" ? "" : action === "modifier"
    ? boutonIcone({ icone: "crayon", libelle: `Modifier ${nom}`, trait: "nu", petit: true, attributs: 'data-action="modifier"' })
    : boutonIcone({ icone: "fermer", libelle: `Retirer ${nom}`, trait: "nu", petit: true, attributs: 'data-action="retirer"' });
  return `<li class="ligne" data-variante="entree"${attr("data-cle", cle)}${attr("data-etat", etat)}${apercu(a)}>`
    + (poignee ? `<button type="button" class="ligne-poignee" data-action="deplacer" draggable="true" aria-label="Déplacer ${esc(nom)}">${icone("poignee", { taille: "petite" })}</button>` : "")
    + `<span class="ligne-mot">${t(nom)}</span>${meta ? `<span class="ligne-meta">${t(meta)}</span>` : ""}${b ? `<span class="ligne-droite">${b}</span>` : ""}</li>`;
}

/** La dernière ligne d'une feuille : un champ sur le filet. */
export function ligneAjout({ id, indication, valeur = "", cle, apercu: a }) {
  return `<li class="ligne" data-variante="ajout"${attr("data-cle", cle)}${apercu(a)}><label class="masque" for="${esc(id)}">${t(indication)}</label>${icone("plus", { taille: "petite" })}`
    + `<input class="ligne-saisie" id="${esc(id)}" type="text" value="${esc(valeur)}" placeholder="${esc(indication)}" autocomplete="off" enterkeyhint="done"></li>`;
}

/** « Choisir l'enseigne » ouvert en place, sous l'article. */
export function choixEnseigne({ article, enseignes }) {
  return `<li class="ligne-choix" role="group" aria-label="${esc(`Enseigne pour ${article}`)}">${enseignes.map((e) => typeof e === "string" ? bouton({ libelle: e, variante: "puce" }) : bouton({ libelle: e.nom, variante: "puce", attributs: `data-action="choisir-enseigne" data-valeur="${esc(e.cle)}"` })).join("")}</li>`;
}

/* ==========================================================================
   NAVIGATION : onglets en bas au téléphone, barre fine en haut à l'ordinateur
   ========================================================================== */

export const PAGES = [["au-menu", "Au menu"], ["courses", "Courses"], ["recettes", "Recettes"], ["foyer", "Foyer"]];

/**
 * @param {object} p
 * @param {string} p.active           "au-menu" | "courses" | "recettes" | "foyer"
 * @param {string} [p.apercu]         sur l'entrée « survol »
 */
export function navigation({ active, survol, focus }) {
  return `<nav class="navigation" aria-label="Pages"><span class="navigation-marque">Cambuse</span><ul class="navigation-liste" role="list">`
    + PAGES.map(([cle, nom]) => `<li><a class="navigation-lien" href="#${cle}"${attr("aria-current", cle === active && "page")}${apercu(cle === survol ? "survol" : cle === focus ? "focus" : null)}>${icone(cle)}<span>${t(nom)}</span></a></li>`).join("")
    + `</ul></nav>`;
}

/** L'index A–Z du téléphone : les lettres sans recette restent pâles et inactives. */
export function indexAZ({ lettres }) {
  return `<nav class="index-az" aria-label="Aller à la lettre">${"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((l) => lettres.includes(l)
    ? `<a class="index-az-lettre" href="#lettre-${l}">${l}</a>`
    : `<span class="index-az-lettre" aria-disabled="true">${l}</span>`).join("")}</nav>`;
}

/* ==========================================================================
   ÉTATS COMMUNS : message, confirmation en place, vide, chargement
   ========================================================================== */

/**
 * Un message : erreur, avertissement, confirmation brève. Jamais par la couleur seule.
 * @param {object} p
 * @param {"erreur"|"avertissement"|"confirmation"} p.ton
 * @param {string} p.texte
 * @param {string} [p.action]           HTML d'un bouton (« Réessayer »)
 * @param {"arrivee"} [p.mouvement]
 */
export function message({ ton, texte, action, mouvement }) {
  const role = ton === "confirmation" ? "status" : "alert";
  return `<div class="message" data-ton="${ton}" role="${role}"${attr("data-mouvement", mouvement)}>${icone(ton)}<p class="message-texte">${t(texte)}</p>${action ? `<span class="message-action">${action}</span>` : ""}</div>`;
}

/**
 * La confirmation en place : à l'endroit du bouton touché, sans boîte par-dessus.
 * Le focus va sur la phrase ; Échap ou « Garder » referment.
 */
export function confirmation({ phrase, oui, non = "Garder", cle }) {
  const id = idUnique("confirmation");
  return `<div class="confirmation" role="group"${attr("data-cle", cle)} aria-labelledby="${id}"><p class="confirmation-phrase" id="${id}" tabindex="-1">${t(phrase)}</p>`
    + `<div class="confirmation-boutons">${bouton({ libelle: oui, variante: "principal", attributs: 'data-action="confirmer"' })}${bouton({ libelle: non, attributs: 'data-action="garder"' })}</div></div>`;
}

/** Un écran vide : une ligne et une action. */
export function vide({ texte, actions = "" }) {
  return `<div class="vide"><p class="vide-texte">${t(texte)}</p>${actions}</div>`;
}

/** Le chargement : la forme des fiches, sans animation tournante. */
export function squelette({ rangees = 4 } = {}) {
  return `<div class="squelette" aria-busy="true"><span class="masque" role="status">Chargement</span>`
    + `<span class="squelette-titre"></span><span class="squelette-compte"></span><span class="squelette-pile">`
    + Array.from({ length: rangees }, () => `<span class="squelette-rangee"><span class="squelette-pastille"></span><span class="squelette-lignes"><span></span><span></span></span></span>`).join("")
    + `</span></div>`;
}

/* ==========================================================================
   AMBIANCE : taches à fond perdu, halo de la fiche ouverte
   ========================================================================== */

/**
 * Un groupe de taches qui déborde d'un bord de l'écran.
 * @param {object} p
 * @param {string[]} p.encres          trois encres d'ambiance (règle des trois encres)
 * @param {"haut"|"bas"|"droite"} p.lieu  en haut à droite, en bas à gauche, ou à mi-hauteur à droite
 * @param {string} [p.graine]
 */
export function ambiance({ encres, lieu = "haut", graine = lieu }) {
  const g = tirage(hacher(`ambiance|${graine}`));
  const id = idUnique("tache");
  const m = MATIERE.tache, B = m.boite;
  const ronds = encres.map((e, i) => rond({ cx: B * (0.3 + g() * 0.4), cy: B * (0.3 + g() * 0.4), r: B * (0.18 + g() * 0.08) * (i === 0 ? 1.3 : 1) }, `ambiance-${e}`)).join("");
  return `<div class="ambiance" data-lieu="${lieu}" aria-hidden="true"><svg viewBox="0 0 ${B} ${B}" focusable="false"><defs>${filtreEncre(id, m, 1 + (hacher(graine) % 997))}</defs><g class="ambiance-encres" filter="url(#${id})">${ronds}</g></svg></div>`;
}

/** Le halo d'une fiche ouverte : les encres de sa pastille, plus une encre chaude. */
export function halo({ ingredients }) {
  const encres = encresHalo(ingredients);
  const g = tirage(hacher(`halo|${encres.join()}`));
  const id = idUnique("halo");
  const m = MATIERE.halo, B = m.boite;
  const ronds = encres.map((e) => rond({ cx: B * (0.25 + g() * 0.5), cy: B * (0.3 + g() * 0.4), r: B * (0.2 + g() * 0.08) }, `ambiance-${e}`)).join("");
  return `<div class="halo" aria-hidden="true"><svg viewBox="0 0 ${B} ${B}" preserveAspectRatio="none" focusable="false"><defs>${filtreEncre(id, m, 3)}</defs><g class="halo-encres" filter="url(#${id})">${ronds}</g></svg></div>`;
}
