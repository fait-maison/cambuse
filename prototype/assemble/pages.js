/* ==========================================================================
   Une fonction par page : les pages des wireframes, assemblées avec les
   composants du design system (ds/), importés tels quels. Rien n'y est
   recopié ; ce fichier ne fait que choisir, ordonner et nourrir les
   composants. La mise en page est dans style.css.

   Chaque page rend { contenu, principal, index, encres } :
   - contenu : ce qui défile ;
   - principal : le bouton principal, collé en bas au téléphone ;
   - index : l'index A–Z du téléphone (Recettes) ;
   - encres : les trois encres d'ambiance de l'écran.
   ========================================================================== */
import * as C from "./ds/js/composants.js";
import * as F from "./ds/js/formats.js";
import { encresEcran, encresHalo } from "./ds/js/pastille.js";
import * as E from "./etat.js";

const CHAUDES_ONGLETS = ["orange", "jaune", "rose"];
const ordi = (c) => c.d === "d";
const act = (action, valeur) => `data-action="${action}"${valeur !== undefined ? ` data-valeur="${C.esc(valeur)}"` : ""}`;
const lettreDe = (nom) => { const l = nom.normalize("NFD")[0].toLocaleUpperCase("fr-FR"); return l === "Œ" ? "O" : l; };

function entete(titre, compte, action = "") {
  return `<header class="proto-entete"><div class="proto-titre"><h1 class="titre-ecran">${C.esc(titre)}</h1>${compte ? `<p class="compteur">${C.esc(F.typo(compte))}</p>` : ""}</div>${action ? `<div class="proto-entete-action">${action}</div>` : ""}</header>`;
}
const grille = (gauche, droite, { g = 5 } = {}) => `<div class="proto-grille" data-gauche="${g}"><div class="proto-gauche">${gauche}</div><div class="proto-droite">${droite}</div></div>`;

/* ---------- La fiche ouverte et la saisie (pleine page au téléphone, à côté à l'ordinateur) ---------- */
function ficheOuverte(c, id) {
  const { e, ui } = c;
  const r = E.recette(e, id);
  if (!r) return "";
  const conf = ui.confirmation?.type === "recette" ? C.confirmation({ phrase: "La recette et ses tampons seront supprimés.", oui: "Supprimer la recette", cle: "recette" }) : "";
  return C.ficheOuverte({
    recette: E.pourAffichage(e, r), statut: E.statut(e, id), aujourdhui: e.aujourdhui,
    maxTampons: ordi(c) ? 8 : 6, nouveau: ui.animer?.tampon === id, confirmation: conf,
    mouvement: ui.animer?.fiche ? "sortie" : undefined,
  });
}
function saisie(c) {
  const s = c.ui.saisie;
  return C.ficheVierge({
    id: "saisie", titre: s.id ? "Modifier la recette" : "Ajouter une recette", nom: s.nom,
    ingredients: s.texte ? s.texte.split("\n") : [], erreurNom: s.erreur, etat: s.etat,
  });
}
/** À côté de la liste, à l'ordinateur : la saisie, la fiche ouverte, ou la table nue. */
const aCote = (c) => (c.ui.saisie ? saisie(c) : c.ui.fiche ? ficheOuverte(c, c.ui.fiche) : "");
const encresAvecFiche = (c, sinon) => { const r = c.ui.fiche && E.recette(c.e, c.ui.fiche); return r && (ordi(c) || c.ui.page === "fiche") ? encresHalo(r.ingredients) : sinon; };

/* ============================== AU MENU ============================== */
export function auMenu(c) {
  const { e, ui } = c;
  const plats = e.menu.map((id) => E.pourAffichage(e, E.recette(e, id)));
  const cuits = E.derniers(e);
  const principal = C.bouton({ libelle: "Ajouter des plats", variante: "principal", icone: "plus", pleine: !ordi(c), attributs: act("aller", "recettes") });
  const table = plats.length
    ? `<div class="table">${plats.map((r) => C.fichePosee({ recette: r, ouverte: ordi(c) && ui.fiche === r.id })).join("")}</div>`
    : C.vide({ texte: "Aucun plat au menu." });
  const cuisines = cuits.length
    ? `<section class="proto-groupe" aria-labelledby="t-cuisines"><h2 class="etiquette" id="t-cuisines">Cuisinés</h2><div class="table">`
      + cuits.map((x, i) => C.fichePosee({ recette: E.pourAffichage(e, E.recette(e, x.recette)), petite: true, date: x.date, aujourdhui: e.aujourdhui, angle: i, nouveau: i === 0 && ui.animer?.tampon === x.recette, ouverte: ordi(c) && ui.fiche === x.recette })).join("")
      + `</div>${C.bouton({ libelle: "Tout l'historique", variante: "lien", attributs: act("aller", "historique") })}</section>`
    : "";
  const gauche = entete("Au menu", F.aCuisiner(plats.length), ordi(c) ? principal : "") + `<div class="proto-pile">${table}${cuisines}</div>`;
  return { contenu: ordi(c) ? grille(gauche, aCote(c), { g: 7 }) : gauche, principal: ordi(c) ? "" : principal, encres: encresAvecFiche(c, encresEcran("au-menu")) };
}

/* ============================== HISTORIQUE ============================== */
export function historique(c) {
  const { e, ui } = c;
  const j = E.journal(e);
  let liste = "", mois = "", n = 0;
  for (const x of j) {
    const m = x.date.slice(0, 7);
    if (m !== mois) { mois = m; liste += C.onglet({ texte: F.moisHistorique(x.date, e.aujourdhui), forme: "lettre", teinte: (n++ % 3) + 1 }); }
    liste += C.ficheRangee({ recette: E.pourAffichage(e, E.recette(e, x.recette)), meta: `Cuisinée le ${F.dateCourte(x.date, e.aujourdhui)}`, ouverte: ordi(c) && ui.fiche === x.recette });
  }
  const gauche = `<div class="proto-retour">${C.bouton({ libelle: "Au menu", variante: "lien", icone: "retour", attributs: act("aller", "au-menu") })}</div>`
    + entete("Historique", F.platsCuisines(j.length))
    + (j.length ? `<div class="boite">${liste}</div>` : C.vide({ texte: "Aucun plat cuisiné pour l'instant." }));
  return { contenu: ordi(c) ? grille(gauche, aCote(c)) : gauche, encres: encresAvecFiche(c, encresEcran("historique")) };
}

/* ============================== COURSES ============================== */
function groupes(e) {
  const l = e.enseignes.map((x) => ({ cle: x.id, nom: x.nom, teinte: x.teinte, art: e.articles.filter((a) => a.enseigne === x.id) }));
  l.push({ cle: "repartir", nom: "À répartir", repartir: true, art: e.articles.filter((a) => !a.enseigne || !E.enseigne(e, a.enseigne)) });
  return l.filter((g) => g.art.length);
}
function lignesGroupe(c, g, { poignee } = {}) {
  const { e, ui } = c;
  return g.art.map((a) => {
    const droite = g.repartir ? C.bouton({ libelle: "Choisir l'enseigne", taille: ordi(c) ? "mini" : "petit", attributs: `${act("choisir-ouvrir", a.id)} aria-expanded="${ui.choix === a.id}"` }) : undefined;
    return C.ligneArticle({ id: `art-${a.id}`, cle: a.id, nom: a.nom, pris: a.pris, basique: E.estBasique(e, a), poignee, etat: ui.signal === a.id ? "signal" : undefined, droite })
      + (ui.choix === a.id ? C.choixEnseigne({ article: a.nom, enseignes: e.enseignes.filter((x) => x.id !== a.enseigne).map((x) => ({ cle: x.id, nom: x.nom })) }) : "");
  }).join("");
}
export function courses(c) {
  const { e, ui } = c;
  const total = e.articles.length, pris = e.articles.filter((a) => a.pris).length;
  const gs = groupes(e);
  const purge = ui.confirmation?.type === "pris";
  const tete = entete("Courses", F.surTotal(pris, total), purge ? "" : C.bouton({ libelle: "Retirer les articles pris", taille: "petit", desactive: !pris, attributs: act("retirer-pris") }))
    + (purge ? (() => { const p = F.retirerPris(pris, total); return `<div class="proto-confirmation">${C.confirmation({ phrase: p.phrase, oui: p.action, non: "Annuler", cle: "pris" })}</div>`; })() : "");
  const basiques = C.bouton({ libelle: "Ajouter les basiques", icone: "plus", desactive: !e.basiques.length || E.basiquesTousAPrendre(e), attributs: act("basiques") });
  const laisses = E.laissesDeCote(e);
  const garde = laisses.length ? `<p class="proto-garde">${C.esc(F.typo(`Pas ajoutés, déjà à la maison : ${laisses.join(", ")}.`))} ${C.bouton({ libelle: "Modifier le garde-manger", variante: "lien", attributs: act("aller", "foyer") })}</p>` : "";
  const champAjout = C.champ({ id: "ajout-article", libelle: "Ajouter un article", libelleMasque: true, indication: "Ajouter un article", valeur: ui.ajout ?? "" });

  if (!total) {
    const corps = tete + C.vide({ texte: "La liste de courses est vide.", actions: C.bouton({ libelle: "Choisir des plats", variante: "lien", attributs: act("aller", "recettes") }) })
      + `<div class="proto-pile">${champAjout}<div>${basiques}</div></div>`;
    return { contenu: corps, encres: CHAUDES_ONGLETS };
  }
  if (ordi(c)) {
    const feuilles = gs.map((g) => C.feuille({
      cle: g.cle, onglet: g.repartir ? undefined : { texte: g.nom, teinte: g.teinte }, titre: g.repartir ? "À répartir" : undefined,
      compte: F.surTotal(g.art.filter((a) => a.pris).length, g.art.length), pointilles: g.repartir, cible: ui.cible === g.cle,
      lignes: lignesGroupe(c, g, { poignee: true }),
    })).join("");
    const ajout = `<div class="proto-ajout"><div class="proto-rang proto-rang-plein">${champAjout}${C.bouton({ libelle: "Ajouter", attributs: act("ajouter-article") })}</div>${basiques}</div>`;
    return { contenu: `<div class="proto-courses-tete">${tete}${ajout}</div><div class="proto-feuilles">${feuilles}</div>${garde}`, encres: CHAUDES_ONGLETS };
  }
  const actif = gs.find((g) => g.cle === ui.enseigneActive) ?? gs[0];
  const tabs = C.onglets({ liste: gs.map((g) => ({ texte: g.nom, compte: g.art.length, teinte: g.teinte, forme: g.repartir ? "repartir" : "enseigne", actif: g.cle === actif.cle, cle: g.cle })) });
  const f = C.feuille({
    cle: actif.cle, titre: actif.nom, compte: F.surTotal(actif.art.filter((a) => a.pris).length, actif.art.length), pointilles: actif.repartir,
    lignes: lignesGroupe(c, actif) + C.ligneAjout({ id: `ajout-${actif.cle}`, cle: actif.cle, indication: "Ajouter un article", valeur: ui.ajout ?? "" }),
  });
  return { contenu: `${tete}<div class="proto-onglets">${tabs}</div>${f}<div class="proto-basiques">${basiques}</div>${garde}`, encres: CHAUDES_ONGLETS };
}

/* ============================== RECETTES ============================== */
export function recettes(c) {
  const { e, ui } = c;
  const n = e.recettes.length;
  const liste = E.bibliotheque(e, { recherche: ui.recherche, tri: ui.tri });
  const principal = C.bouton({ libelle: "Ajouter une recette", variante: "principal", icone: "plus", pleine: !ordi(c), attributs: act("ajouter-recette") });
  const compte = !n ? "Aucune recette" : ui.recherche ? F.surTotal(liste.length, n) : F.nombreRecettes(n);
  let corps = "";
  if (!n) corps = C.vide({ texte: "Aucune recette pour l'instant." });
  else {
    corps += C.champ({ id: "recherche", libelle: "Chercher une recette", libelleMasque: true, icone: "recherche", indication: "Nom ou ingrédient", valeur: ui.recherche, effacer: true, role: "search" });
    corps += C.segment({ libelle: "Trier", nom: "tri", actif: ui.tri, options: [{ valeur: "az", texte: "A à Z" }, { valeur: "date", texte: "Dernière fois cuisinée" }] });
    if (!liste.length) corps += C.vide({ texte: `Aucune recette avec « ${ui.recherche} ».`, actions: C.bouton({ libelle: "Effacer la recherche", attributs: act("effacer") }) });
    else {
      let h = "", lettre = "", k = 0;
      for (const { r, avec } of liste) {
        if (ui.tri === "az") { const L = lettreDe(r.nom); if (L !== lettre) { lettre = L; h += C.onglet({ texte: L, forme: "lettre", teinte: (k++ % 3) + 1, id: `lettre-${L}` }); } }
        h += C.ficheRangee({ recette: E.pourAffichage(e, r), aujourdhui: e.aujourdhui, tri: ui.tri === "date", avec, ouverte: ordi(c) && ui.fiche === r.id });
      }
      corps += `<div class="boite">${h}</div>`;
    }
  }
  const gauche = entete("Recettes", compte, ordi(c) ? principal : "") + `<div class="proto-pile">${corps}</div>`;
  const avecIndex = !ordi(c) && n && ui.tri === "az" && !ui.recherche;
  return {
    contenu: ordi(c) ? grille(gauche, aCote(c)) : gauche,
    principal: ordi(c) ? "" : principal,
    index: avecIndex ? C.indexAZ({ lettres: [...new Set(e.recettes.map((r) => lettreDe(r.nom)))] }) : "",
    encres: encresAvecFiche(c, CHAUDES_ONGLETS),
  };
}

/* ============================== FICHE et SAISIE (téléphone) ============================== */
export function fiche(c) {
  return { contenu: `<div class="proto-fiche">${ficheOuverte(c, c.ui.fiche)}</div>`, encres: encresAvecFiche(c, encresEcran("fiche")) };
}
export function ajouter(c) {
  return { contenu: `<div class="proto-fiche">${saisie(c)}</div>`, encres: encresEcran("ajouter") };
}

/* ============================== FOYER ============================== */
function lignesEnseignes(c) {
  const { e, ui } = c;
  return e.enseignes.map((x) => {
    if (ui.edition !== x.id) return C.ligneEntree({ nom: x.nom, cle: x.id, meta: F.nombreProduits(x.produits.length), action: "modifier" });
    const conf = ui.confirmation?.type === "enseigne";
    const n = x.produits.length, de = /^[aeiouyàâéèêëîïôöùûüœh]/i.test(x.nom) ? "d'" : "de ";
    const phrase = n === 0 ? `${x.nom} quitte les enseignes ; aucun produit n'y est rattaché.` : n === 1 ? `Le produit ${de}${x.nom} repasse « À répartir ».` : `Les ${n} produits ${de}${x.nom} repassent « À répartir ».`;
    return `<li class="proto-edition-enseigne" data-cle="${C.esc(x.id)}">`
      + C.champ({ id: `ens-nom-${x.id}`, libelle: "Nom", valeur: x.nom })
      + `<div class="proto-pile"><p class="etiquette">Ce qu'on y achète</p>${C.feuille({ cle: `produits-${x.id}`, lignes: x.produits.map((p) => C.ligneEntree({ nom: p, cle: p })).join("") + C.ligneAjout({ id: `ajout-produit-${x.id}`, cle: x.id, indication: "Ajouter un produit" }) })}</div>`
      + `<div class="proto-rang">${C.boutonIcone({ icone: "monter", libelle: "Monter", attributs: act("monter", x.id) })}${C.boutonIcone({ icone: "descendre", libelle: "Descendre", attributs: act("descendre", x.id) })}<span class="proto-espace"></span>${conf ? "" : C.bouton({ libelle: "Supprimer l'enseigne", variante: "lien", attributs: act("enseigne-supprimer", x.id) })}</div>`
      + (conf ? C.confirmation({ phrase, oui: "Supprimer l'enseigne", cle: "enseigne" }) : C.bouton({ libelle: "Fermer", attributs: act("enseigne-fermer") }))
      + `</li>`;
  }).join("") + C.ligneAjout({ id: "ajout-enseigne", cle: "enseignes", indication: "Ajouter une enseigne" });
}
export function foyer(c) {
  const { e, ui } = c;
  const nom = ui.edition === "foyer"
    ? `<div class="proto-pile">${C.champ({ id: "foyer-nom", libelle: "Nom du foyer", valeur: e.foyer.nom })}<div class="proto-rang">${C.bouton({ libelle: "Enregistrer", variante: "principal", taille: "petit", attributs: act("foyer-enregistrer") })}${C.bouton({ libelle: "Annuler", taille: "petit", attributs: act("foyer-annuler") })}</div></div>`
    : e.foyer.nom
      ? `<div class="proto-nom-foyer"><span class="compteur">${C.esc(e.foyer.nom)}</span>${C.boutonIcone({ icone: "crayon", libelle: "Modifier le nom du foyer", trait: "nu", petit: true, attributs: act("foyer-modifier") })}</div>`
      : C.bouton({ libelle: "Nommer le foyer", variante: "lien", attributs: act("foyer-modifier") });
  const basiques = C.feuille({ cle: "basiques", titre: "Produits basiques", compte: String(e.basiques.length), lignes: e.basiques.map((b) => C.ligneEntree({ nom: b, cle: b })).join("") + C.ligneAjout({ id: "ajout-basique", cle: "basiques", indication: "Ajouter un produit basique" }) });
  const garde = C.feuille({ cle: "garde", titre: "Garde-manger", compte: String(e.garde.length), lignes: e.garde.map((g) => C.ligneEntree({ nom: g, cle: g })).join("") + C.ligneAjout({ id: "ajout-garde", cle: "garde", indication: "Ajouter au garde-manger" }) });
  const enseignes = C.feuille({ cle: "enseignes", titre: "Enseignes", compte: String(e.enseignes.length), lignes: lignesEnseignes(c) });
  const personnes = `<section class="proto-pile" aria-labelledby="t-personnes"><h2 class="etiquette" id="t-personnes">Personnes du foyer</h2>${C.feuille({ lignes: e.foyer.personnes.map((p) => C.ligneEntree({ nom: p, action: "aucune" })).join("") })}<div>${C.bouton({ libelle: "Se déconnecter", icone: "sortie", attributs: act("deconnecter") })}</div></section>`;
  const tete = `<header class="proto-entete"><div class="proto-titre"><h1 class="titre-ecran">Foyer</h1>${nom}</div></header>`;
  if (ordi(c)) return { contenu: tete + `<div class="proto-grille" data-gauche="8"><div class="proto-gauche"><div class="proto-deux">${basiques}${garde}</div>${personnes}</div><div class="proto-droite proto-droite-libre">${enseignes}</div></div>`, encres: encresEcran("foyer") };
  return { contenu: tete + `<div class="proto-pile proto-pile-large">${basiques}${garde}${enseignes}${personnes}</div>`, encres: encresEcran("foyer") };
}

export const PAGES = { "au-menu": auMenu, historique, courses, recettes, fiche, ajouter, foyer };
