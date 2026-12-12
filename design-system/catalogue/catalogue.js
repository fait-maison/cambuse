/* ==========================================================================
   Le catalogue du design system : chaque composant dans toutes ses positions
   et tous ses états, au téléphone et à l'ordinateur, en clair et en sombre,
   avec un statut. Il importe le design system tel quel ; il ne fait que de
   la mise en page et fournit les données d'exemple.
   ========================================================================== */
import * as C from "../js/composants.js";
import { icone, LISTE_ICONES } from "../js/icones.js";
import * as F from "../js/formats.js";
import { tiragePastille, encresEcran, grainePastille } from "../js/pastille.js";
import { AUJ, RECETTES } from "./exemples.js";

/* ---------- Données d'exemple ---------- */
const rec = (nom) => RECETTES.find((r) => r.nom === nom) || { nom, ingredients: [], derniere: null };
const BOURG = { ...rec("bourguignon aux champignons et lentilles"), tampons: ["2026-10-12", "2026-09-21", "2026-09-07", "2026-08-10", "2026-07-13", "2026-06-02", "2026-05-05", "2025-03-08"] };
const CUITE = { ...BOURG, auMenu: false, tampons: [AUJ, ...BOURG.tampons] };
const JAMAIS = { ...rec("lasagnes aux lentilles"), tampons: [] };
const A_CUISINER = ["bourguignon aux champignons et lentilles", "bo bun tofu", "couscous", "quiche poireaux et champignons"].map(rec);
const CUISINES = [["chili sin carne", "2026-11-18"], ["risotto", "2026-11-16"], ["croque champignons-épinards", "2026-11-14"], ["endives au gratin fromager", "2026-11-12"], ["welsh aux champignons", "2026-11-10"], ["tiramisu", "2026-11-08"]];
/* articles : [nom, pris, basique] */
const ENSEIGNES = [
  { nom: "Maraîcher Wazemmes", teinte: 1, art: [["carottes"], ["champignons de paris", 1], ["oignons", 1], ["ail"], ["poireaux"], ["courgettes"], ["navets"], ["céleri"], ["coriandre"], ["salade verte"], ["concombre", 1], ["épinards frais"]] },
  { nom: "Parents Primeurs", teinte: 2, art: [["citron"], ["persil"], ["basilic"], ["poivron rouge"], ["poivron vert"], ["pommes de terre"]] },
  { nom: "Asie Nord", teinte: 3, art: [["vermicelles de riz"], ["tofu ferme"], ["sauce soja"], ["huile de sésame", 1], ["cacahuètes"]] },
  { nom: "Day by day", teinte: 1, art: [["lentilles vertes"], ["pois chiches"], ["semoule"], ["raisins secs"], ["ras-el-hanout"]] },
  { nom: "Naturalia/Biocoop", teinte: 2, art: [["yaourts nature", 0, 1], ["pâte brisée"], ["crème fraîche"], ["emmental"], ["vin de bourgogne"]] },
  { nom: "O'Tera", teinte: 3, art: [["œufs bio", 0, 1], ["lait"], ["miel"], ["harissa"]] },
];
const A_REPARTIR = ["gingembre", "galettes de maïs", "piment thaï séché"];
const BASIQUES = ["yaourts nature", "œufs bio", "pain au levain", "lait d'avoine"];
const GARDE = ["beurre", "farine", "huile d'olive", "sel", "sucre", "riz basmati"];
const pris = (e) => e.art.filter((a) => a[1]).length;
const id = (p) => C.idUnique(p);

const lignesEnseigne = (e, o = {}) => e.art.slice(0, o.max ?? e.art.length).map(([nom, p, b]) => C.ligneArticle({ id: id("art"), nom, pris: !!p, basique: !!b, poignee: o.poignee })).join("")
  + (o.ajout === false ? "" : C.ligneAjout({ id: id("ajout"), indication: "Ajouter un article" }));
const choisir = (mini) => C.bouton({ libelle: "Choisir l'enseigne", taille: mini ? "mini" : "petit" });

/* ---------- Statuts ---------- */
const STATUTS = { retenu: "Retenu", propose: "Proposé", ajoute: "Ajouté par le design system" };

/* ---------- Sections et spécimens ----------
   { titre, statut, note, html: () => HTML (appelé une fois par thème), d: colonnes à l'ordinateur (sur 12),
     nu: écran sans marge intérieure, rejouer: une démonstration de mouvement } */
const S = [];
const section = (id, nom, intro, specimens) => S.push({ id, nom, intro, specimens });

/* ============================== VALEURS ============================== */
const ROLES = [
  ["table", "Le fond des écrans"], ["fiche", "Fiches, feuilles, champs"], ["fiche-levee", "La fiche ouverte"],
  ["encre", "Texte, icônes, traits, bouton principal"], ["encre-pale", "Texte secondaire sur le papier"], ["sur-encre", "Texte sur l'encre"],
  ["filet", "Lignes d'une fiche, séparations"], ["contour", "Champs, boutons secondaires"],
  ["tampon", "Tous les tampons, rien d'autre"], ["surligneur", "Un produit basique"], ["decalage", "Le décalage d'encre des grands titres"],
  ["onglet-1", "Intercalaires et enseignes (encres d'ambiance pleines)"], ["onglet-2", "Intercalaires et enseignes"], ["onglet-3", "Intercalaires et enseignes"], ["sur-onglet", "Texte des onglets teintés : l'encre de nuit"],
  ["erreur", "Erreur"], ["avertissement", "Avertissement"], ["confirmation", "Confirmation"],
  ["survol", "Survol"], ["appui", "Appui"], ["desactive-fond", "Désactivé"], ["desactive-texte", "Désactivé"],
];
const AMBIANCES = ["orange", "jaune", "rose", "rouge", "bleu", "vert"];
const CONTRASTES = [
  ["encre", "fiche"], ["encre", "table"], ["encre-pale", "fiche"], ["encre-pale", "table"], ["tampon", "fiche"], ["tampon", "table"],
  ["erreur", "fiche"], ["avertissement", "fiche"], ["confirmation", "fiche"], ["sur-encre", "encre"],
  ["encre", "surligneur"], ["encre-pale", "surligneur"], ["sur-onglet", "onglet-1"], ["sur-onglet", "onglet-2"], ["sur-onglet", "onglet-3"], ["encre", "fiche-levee"],
];
const ech = (role) => `<span class="cat-ech-paire"><span data-schema="clair"><span class="cat-ech" style="background: var(--couleur-${role})"></span></span><span data-schema="sombre"><span class="cat-ech" style="background: var(--couleur-${role})"></span></span></span>`;

function valeursCouleurs() {
  return `<div class="cat-tableau-defile"><table class="cat-tableau"><thead><tr><th>Rôle</th><th>Clair · sombre</th><th>Usage</th></tr></thead><tbody>`
    + ROLES.map(([r, u]) => `<tr><td><code>--couleur-${r}</code></td><td>${ech(r)}</td><td>${u}</td></tr>`).join("")
    + AMBIANCES.map((a) => `<tr><td><code>--couleur-pastille-${a}</code><br><code>--couleur-ambiance-${a}</code></td><td>${ech(`pastille-${a}`)} ${ech(`ambiance-${a}`)}</td><td>Pastilles (les mêmes en sombre) ; taches et halo (à moitié d'intensité en sombre)</td></tr>`).join("")
    + `</tbody></table></div>`;
}
function valeursContrastes() {
  return `<div class="cat-tableau-defile"><table class="cat-tableau" data-contrastes><thead><tr><th>Texte</th><th>Sur</th><th>Clair</th><th>Sombre</th></tr></thead><tbody>`
    + CONTRASTES.map(([t, f]) => `<tr data-texte="${t}" data-fond="${f}"><td><code>${t}</code></td><td><code>${f}</code></td><td data-mesure="clair">…</td><td data-mesure="sombre">…</td></tr>`).join("")
    + `</tbody></table></div>`;
}

const TYPO = [
  ["Titre d'écran", `<h1 class="titre-ecran">Au menu</h1>`],
  ["Nom de la recette ouverte", `<p class="fiche-titre" style="display:block">bourguignon aux champignons et lentilles</p>`],
  ["Nom de recette en liste", `<p class="fiche-nom">blanquette de champignons et haricots blancs</p>`],
  ["Article de courses", `<ul class="feuille-lignes" role="list">${C.ligneArticle({ id: "t-a", nom: "champignons de paris" })}</ul>`],
  ["Texte", `<p>lentilles vertes, oignon, ail, bouquet garni (laurier + thym)</p>`],
  ["Ligne pâle", `<p class="fiche-meta" style="background:var(--couleur-fiche)"><span>Cuisinée le 12 oct.</span></p>`],
  ["Compteur", `<p class="compteur">4 sur 45</p>`],
  ["Étiquette", `<p class="etiquette">Cuisinés</p>`],
  ["Lettrage de tampon", `<div class="cat-rang">${C.tampon({ texte: "19 nov.", angle: 0 })}${C.tampon({ texte: "Au menu", angle: 1, petit: true })}</div>`],
];
const ESPACES = [2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 32, 40, 48, 64];

section("valeurs", "Valeurs", "Les jetons de styles/tokens.css : palette et rôles, clair et sombre, typographie, espaces, formes, ombres, icônes. Le mouvement a sa propre section.", [
  { titre: "Palette « Imprimé » et « Nuit bleutée », par rôle", statut: "retenu", d: 12, nu: false, html: valeursCouleurs, une: true,
    note: "Chaque rôle s'écrit avec light-dark() : la même couleur de rôle donne la valeur claire ou sombre selon le thème de l'écran. Survol, appui et désactivé sont l'encre mêlée au papier, jamais un gris." },
  { titre: "Contrastes, mesurés dans la page", statut: "retenu", d: 8, html: valeursContrastes, une: true,
    note: "Calculés à partir des couleurs rendues par le navigateur (le surligneur et les onglets posés sur la fiche). WCAG 2.1 AA : 4,5:1 pour le texte. L'encre pâle reste sur le papier : jamais sur la table sous une tache." },
  { titre: "Typographie : l'échelle « affiche mesurée »", statut: "retenu", d: 7,
    note: "Bricolage Grotesque seule. Tailles au téléphone, puis à l'ordinateur avec le sélecteur Appareil.",
    html: () => TYPO.map(([l, h]) => `<div class="cat-pile"><span class="cat-lg">${l}</span>${h}</div>`).join("") },
  { titre: "Espaces", statut: "retenu", d: 6, note: "Serré dans un groupe (8 à 12), large entre les groupes (24 à 32). Gouttière de 16 au téléphone, 48 à l'ordinateur.",
    html: () => ESPACES.map((e) => `<div class="cat-rang" style="flex-wrap:nowrap"><code class="cat-lg" style="width:96px">--espace-${e}</code><span class="cat-barre" style="width: var(--espace-${e})"></span></div>`).join("") },
  { titre: "Formes : papier net, contrôles ronds", statut: "retenu", d: 8,
    note: "Papier 2 px, onglet 4 px en haut, contrôles en pilule, zone de texte 16 px, pastilles et boutons à icône ronds. Hauteurs : principal 52 / 44, secondaire 48 / 44, petit 40 / 36, icône 44.",
    html: () => `<div class="cat-rang">${C.onglet({ texte: "B", forme: "lettre", teinte: 2 })}${C.bouton({ libelle: "Ajouter des plats", variante: "principal", icone: "plus" })}${C.bouton({ libelle: "Ajouter les basiques", icone: "plus" })}${C.bouton({ libelle: "Retirer les articles pris", taille: "petit" })}${C.boutonIcone({ icone: "plus", libelle: "Ajouter au menu" })}${C.boutonIcone({ icone: "fermer", libelle: "Retirer", trait: "nu", petit: true })}</div>`
      + C.champ({ id: id("f"), libelle: "Chercher une recette", libelleMasque: true, icone: "recherche", indication: "Nom ou ingrédient" }) },
  { titre: "Ombres : trois couches", statut: "retenu", d: 9,
    note: "La table n'a pas d'ombre ; le papier posé une ombre courte ; la feuille levée (fiche ouverte, ligne qu'on déplace) une ombre marquée. En sombre, la fiche levée s'éclaircit et l'ombre devient nuit profonde.",
    html: () => `<div class="cat-grille" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="cat-pile"><span class="cat-lg">Table</span><div style="height:84px;border:1px dashed var(--couleur-contour);border-radius:2px"></div></div><div class="cat-pile"><span class="cat-lg">Papier posé</span><div style="height:84px;background:var(--couleur-fiche);box-shadow:var(--ombre-posee);border-radius:var(--rayon-papier)"></div></div><div class="cat-pile"><span class="cat-lg">Feuille levée</span><div style="height:84px;background:var(--couleur-fiche-levee);box-shadow:var(--ombre-levee);border-radius:var(--rayon-papier)"></div></div></div>` },
  { titre: "Icônes au trait", statut: "retenu", d: 12,
    note: "Grille de 24, trait de 1,75, extrémités arrondies ; 22 px dans les boutons et la navigation, 20 dans les champs, 18 dans les lignes. Les trois icônes d'état (erreur, avertissement, confirmation) sont ajoutées par le design system.",
    html: () => `<div class="cat-icones">${LISTE_ICONES.map((n) => `<div class="cat-icone">${icone(n)}<span>${n}</span></div>`).join("")}</div><div class="cat-rang"><span class="cat-lg">22 · 20 · 18</span>${icone("tampon")}${icone("tampon", { taille: "champ" })}${icone("tampon", { taille: "petite" })}</div>` },
]);

/* ============================== FICHE ============================== */
const boite = (o = {}) => {
  const l = RECETTES.slice(0, o.max ?? 6);
  let h = "", lettre = "";
  for (const r of l) {
    const L = r.nom[0].toLocaleUpperCase("fr-FR");
    if (L !== lettre) { lettre = L; h += C.onglet({ texte: L, forme: "lettre", teinte: (L.charCodeAt(0) % 3) + 1 }); }
    h += C.ficheRangee({ recette: r, aujourdhui: AUJ, ouverte: o.ouverte && r.nom === BOURG.nom });
  }
  return `<div class="boite">${h}</div>`;
};
section("fiche", "Fiche", "Une recette, toujours la même fiche : rangée dans la boîte, posée sur la table, ouverte en main, vierge pour la saisie. Toute la fiche se touche pour l'ouvrir, sauf son bouton rond.", [
  { titre: "Rangée : la boîte, un intercalaire par lettre", statut: "retenu", d: 5, html: () => boite({ max: 6 }),
    note: "Pastille, nom (deux lignes au plus), ligne pâle de la dernière fois cuisinée ; le tampon « Au menu » devant la date ; « + » devient « ✓ » plein. Les noms sont en minuscules, mis ainsi à l'enregistrement." },
  { titre: "Rangée : tri par dernière fois cuisinée, recherche", statut: "retenu", d: 5,
    note: "Avec le tri, ni intercalaires ni index, et « Pas cuisinée depuis 9 semaines » à partir de deux semaines. Une recette trouvée par un ingrédient le montre à la place de sa ligne pâle, en gras à l'encre : le surligneur reste réservé aux basiques.",
    html: () => `<div class="boite">${["hachis parmentier", "couscous", "chili sin carne", "sablés"].map((n) => C.ficheRangee({ recette: rec(n), aujourdhui: AUJ, tri: true })).join("")}</div><span class="cat-lg">Recherche « lentilles »</span><div class="boite">${C.ficheRangee({ recette: BOURG, aujourdhui: AUJ, avec: "lentilles vertes" })}${C.ficheRangee({ recette: rec("lasagnes aux lentilles"), aujourdhui: AUJ, avec: "lentilles vertes" })}</div>` },
  { titre: "Rangée : survol, appui, focus, ouverte à côté", statut: "retenu", d: 5,
    note: "Survol et appui : l'encre mêlée au papier. Focus : l'anneau d'encre autour de la fiche. Ouverte à côté (ordinateur) : un contour à l'encre, à la place du trait à gauche des wireframes (DESIGN.md écarte la bordure de couleur sur le côté d'une carte).",
    html: () => ["survol", "appui", "focus"].map((a) => `<span class="cat-lg">${a}</span>${C.ficheRangee({ recette: rec("banh bao"), aujourdhui: AUJ, apercu: a })}`).join("") + `<span class="cat-lg">ouverte à côté</span>${C.ficheRangee({ recette: BOURG, aujourdhui: AUJ, ouverte: true })}` },
  { titre: "Posée : la table, sans jours ni ordre", statut: "retenu", d: 7,
    note: "Pastille et nom (trois lignes au plus) ; le bouton rond « Cuisinée » pose le tampon du jour. Deux colonnes au téléphone, trois à l'ordinateur.",
    html: () => `<div class="table">${A_CUISINER.map((r, i) => C.fichePosee({ recette: r, apercu: i === 1 ? "survol" : i === 2 ? "focus" : undefined })).join("")}</div><p class="cat-lg">2 : survol · 3 : focus</p>` },
  { titre: "Posée petite : les 6 derniers plats cuisinés", statut: "retenu", d: 7,
    note: "Chaque plat tamponné de sa date, les plus récents d'abord. Le tampon d'un plat qu'on vient de marquer se pose avec un petit mouvement (section Mouvement).",
    html: () => `<p class="etiquette">Cuisinés</p><div class="table">${CUISINES.map(([n, d], i) => C.fichePosee({ recette: rec(n), petite: true, date: d, aujourdhui: AUJ, angle: i })).join("")}</div>${C.bouton({ libelle: "Tout l'historique", variante: "lien" })}` },
  { titre: "Ouverte : au menu", statut: "retenu", d: 7, nu: true,
    note: "Pastille, nom (le registre du titre, avec le décalage d'encre), filet marqué, ingrédients sur des filets, « Cuisinée » et ses tampons, actions. Le halo derrière vient des encres de la pastille. Retour au téléphone, Fermer à l'ordinateur ; les actions passent dans la barre du haut.",
    html: () => `<div style="padding:40px 16px">${C.ficheOuverte({ recette: BOURG, statut: "menu", aujourdhui: AUJ })}</div>` },
  { titre: "Ouverte : pas au menu, jamais cuisinée", statut: "retenu", d: 7, nu: true,
    note: "Sans tampon, la section « Cuisinée » disparaît, intertitre compris. Un seul bouton : « Ajouter au menu ».",
    html: () => `<div style="padding:40px 16px">${C.ficheOuverte({ recette: JAMAIS, statut: "hors", aujourdhui: AUJ })}</div>` },
  { titre: "Ouverte : cuisinée aujourd'hui, confirmation de suppression", statut: "retenu", d: 7, nu: true,
    note: "Parmi les 6 derniers plats cuisinés : « Ajouter au menu » et « Enlever le tampon du 19 nov. », l'un sous l'autre au téléphone. Supprimer se confirme en place, sous la barre du haut ; le focus va sur la phrase.",
    html: () => `<div style="padding:40px 16px">${C.ficheOuverte({ recette: CUITE, statut: "cuite", aujourdhui: AUJ, confirmation: C.confirmation({ phrase: "La recette et ses tampons seront supprimés.", oui: "Supprimer la recette" }) })}</div>` },
  { titre: "Vierge : ajouter une recette", statut: "retenu", d: 7, nu: true,
    note: "Le nom, puis un ingrédient par ligne, sans texte d'aide : les filets le disent. « Enregistrer » est désactivé tant que la fiche est entièrement vierge.",
    html: () => `<div style="padding:24px 16px" class="cat-pile"><span class="cat-lg">Vierge</span>${C.ficheVierge({ etat: "vierge" })}<span class="cat-lg">En cours de saisie</span>${C.ficheVierge({ nom: "dal de lentilles corail", ingredients: ["lentilles corail", "lait de coco", "oignon", "ail", "gingembre", "curry en poudre", "tomates concassées", "coriandre"] })}</div>` },
  { titre: "Vierge : modifier, nom manquant, en cours, échec", statut: "retenu", d: 7, nu: true,
    note: "« Modifier » ouvre la même fiche, remplie. L'erreur du nom s'écrit sous le champ et dit quoi faire. En cours : « Enregistrement… », désactivé. Échec : le message au-dessus du bouton, « Réessayer », la saisie reste.",
    html: () => `<div style="padding:24px 16px" class="cat-pile"><span class="cat-lg">Modifier la recette</span>${C.ficheVierge({ titre: "Modifier la recette", nom: BOURG.nom, ingredients: BOURG.ingredients.slice(0, 4) })}<span class="cat-lg">Nom manquant</span>${C.ficheVierge({ ingredients: ["lentilles corail", "lait de coco"], erreurNom: "La recette a besoin d'un nom." })}<span class="cat-lg">En cours</span>${C.ficheVierge({ nom: "dal de lentilles corail", ingredients: ["lentilles corail"], etat: "en-cours" })}<span class="cat-lg">Échec</span>${C.ficheVierge({ nom: "dal de lentilles corail", ingredients: ["lentilles corail"], etat: "echec" })}</div>` },
]);

/* ============================== FEUILLE ============================== */
section("feuille", "Feuille", "Une feuille de lignes : une enseigne dans les courses, une section du Foyer. Son onglet ou son en-tête, son compteur, ses lignes, puis une ligne pour en ajouter une.", [
  { titre: "Une enseigne, au téléphone : les onglets, une feuille à la fois", statut: "retenu", d: 4, nu: true,
    note: "Les onglets défilent de côté ; l'onglet actif prend le papier de la feuille, les autres gardent la teinte de leur enseigne. Teintes : les encres d'ambiance pleines, texte à l'encre de nuit (l'encre bleue ne garde que 3,5:1 sur l'orange).",
    html: () => `<div style="padding-top:20px">${C.onglets({ liste: [...ENSEIGNES.map((e, i) => ({ texte: e.nom, compte: e.art.length, teinte: e.teinte, actif: i === 0 })), { texte: "À répartir", compte: A_REPARTIR.length, forme: "repartir" }] })}<div style="padding:0 16px 20px">${C.feuille({ titre: ENSEIGNES[0].nom, compte: F.surTotal(pris(ENSEIGNES[0]), ENSEIGNES[0].art.length), lignes: lignesEnseigne(ENSEIGNES[0], { max: 7 }) })}</div></div>` },
  { titre: "Les enseignes à l'ordinateur : chaque feuille sous son onglet", statut: "retenu", d: 12,
    note: "Toutes les feuilles côte à côte, dans l'ordre de Foyer ; une poignée à gauche de chaque article, au survol et au focus.",
    html: () => `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:24px;align-items:start">${ENSEIGNES.slice(0, 3).map((e) => C.feuille({ onglet: { texte: e.nom, teinte: e.teinte }, compte: F.surTotal(pris(e), e.art.length), lignes: lignesEnseigne(e, { max: 5, poignee: true, ajout: false }) })).join("")}</div>` },
  { titre: "À répartir : en pointillés, « Choisir l'enseigne »", statut: "retenu", d: 4,
    note: "Les articles sans enseigne. « Choisir l'enseigne » ouvre en place la liste des enseignes ; l'enseigne choisie est retenue.",
    html: () => C.feuille({ titre: "À répartir", compte: F.surTotal(0, 3), pointilles: true, lignes: C.ligneArticle({ id: id("r"), nom: "gingembre", droite: choisir() }) + C.choixEnseigne({ article: "gingembre", enseignes: ENSEIGNES.map((e) => e.nom) }) + A_REPARTIR.slice(1).map((n) => C.ligneArticle({ id: id("r"), nom: n, droite: choisir() })).join("") }) },
  { titre: "Glisser vers une autre feuille (ordinateur)", statut: "retenu", d: 8,
    note: "La ligne se lève (ombre marquée, légèrement penchée), sa place laisse un creux hachuré, la feuille visée se marque d'un contour en pointillés.",
    html: () => `<div style="display:grid;grid-template-columns:1fr 1fr;gap:24px;align-items:start">${C.feuille({ titre: "À répartir", compte: F.surTotal(0, 3), pointilles: true, lignes: C.ligneArticle({ id: id("g"), nom: "gingembre", etat: "trou" }) + C.ligneArticle({ id: id("g"), nom: "galettes de maïs", poignee: true }) })}<div class="cat-pile">${C.feuille({ onglet: { texte: "Asie Nord", teinte: 3 }, compte: "1 sur 5", cible: true, lignes: lignesEnseigne(ENSEIGNES[2], { max: 3, poignee: true, ajout: false }) })}<ul class="feuille-lignes" role="list">${C.ligneArticle({ id: id("g"), nom: "gingembre", poignee: true, etat: "leve" })}</ul></div></div>` },
  { titre: "Une section du Foyer : produits basiques, garde-manger", statut: "retenu", d: 4,
    note: "Une croix retire une entrée sans confirmation ; la dernière ligne en ajoute une. Vide : la ligne d'ajout seule.",
    html: () => C.feuille({ titre: "Produits basiques", compte: String(BASIQUES.length), lignes: BASIQUES.map((n) => C.ligneEntree({ nom: n })).join("") + C.ligneAjout({ id: id("b"), indication: "Ajouter un produit basique" }) })
      + C.feuille({ titre: "Garde-manger", compte: "0", lignes: C.ligneAjout({ id: id("g"), indication: "Ajouter au garde-manger" }) }) },
  { titre: "Les enseignes du Foyer", statut: "retenu", d: 4,
    note: "Dans l'ordre où on les parcourt ; chacune montre combien de produits y sont rattachés. À l'ordinateur, une poignée réordonne.",
    html: () => C.feuille({ titre: "Enseignes", compte: String(ENSEIGNES.length), lignes: ENSEIGNES.map((e, i) => C.ligneEntree({ nom: e.nom, meta: F.nombreProduits([14, 9, 5, 22, 17, 6][i]), action: "modifier" })).join("") + C.ligneAjout({ id: id("e"), indication: "Ajouter une enseigne" }) }) },
]);

/* ============================== LIGNE ============================== */
section("ligne", "Ligne", "Tout ce qui s'écrit sur un filet. Les articles sont de vraies cases à cocher : toucher une ligne la prend ou la reprend.", [
  { titre: "Article : à prendre, pris, basique, basique pris", statut: "retenu", d: 4,
    note: "Toute la ligne se touche. Un article pris est barré d'un trait de stylo, tracé à la main, différent d'un article à l'autre, et passe à l'encre pâle ; il reste à sa place. Un basique est surligné au jaune, sans autre mention ; les lecteurs d'écran entendent « basique ».",
    html: () => C.feuille({ lignes: [["champignons de paris", 0, 0, 2], ["oignons", 1, 0, 3], ["yaourts nature", 0, 1], ["œufs bio", 1, 1], ["bouquet garni (laurier + thym)", 1]].map(([n, p, b, k]) => C.ligneArticle({ id: id("l"), nom: n, pris: !!p, basique: !!b, nombre: k })).join("") }) },
  { titre: "Article : survol, appui, focus", statut: "retenu", d: 4,
    note: "Le focus est l'anneau d'encre de la case, autour de la ligne. À l'ordinateur, la poignée apparaît au survol et au focus.",
    html: () => C.feuille({ lignes: ["survol", "appui", "focus"].map((a) => C.ligneArticle({ id: id("l"), nom: `carottes (${a})`, apercu: a, poignee: true })).join("") }) },
  { titre: "Poignée au clavier, article déjà dans la liste", statut: "retenu", d: 4,
    note: "Points laissés ouverts aux wireframes, tranchés au design system. La poignée est un bouton « Déplacer gingembre » : au clavier, Entrée ouvre « Choisir l'enseigne » en place, comme au téléphone ; pas de glisser au clavier. Un article saisi alors qu'il est déjà à prendre n'est pas ajouté : sa ligne revient en vue et se signale une fois (fond qui s'efface en 600 ms), et les lecteurs d'écran entendent « carottes : déjà dans la liste ».",
    html: () => C.feuille({ lignes: C.ligneArticle({ id: id("p"), nom: "gingembre", poignee: true, apercu: "focus" }) + C.ligneArticle({ id: id("p"), nom: "carottes", etat: "signal" }) + C.ligneAjout({ id: id("p"), indication: "Ajouter un article", valeur: "carottes" }) }), rejouer: true },
  { titre: "Ingrédient", statut: "retenu", d: 5,
    note: "Un nom sur son filet, sans action, dans l'ordre de la saisie. 34 px au téléphone, 38 à l'ordinateur.",
    html: () => `<ul class="fiche-ingredients" role="list" style="margin:0;background:var(--couleur-fiche);padding:0 16px">${BOURG.ingredients.slice(0, 5).map((n, i) => C.ligneIngredient({ nom: n, garde: i === 3 })).join("")}</ul>` },
  { titre: "Entrée et ligne d'ajout", statut: "retenu", d: 4,
    note: "Une entrée : un nom et une action pour le retirer, ou le modifier pour une enseigne. La ligne d'ajout : un champ sur le filet, en dernière ligne.",
    html: () => C.feuille({ lignes: C.ligneEntree({ nom: "pain au levain" }) + C.ligneEntree({ nom: "Asie Nord", meta: "5 produits", action: "modifier" }) + C.ligneEntree({ nom: "lait d'avoine", apercu: "survol" }) + C.ligneAjout({ id: id("a"), indication: "Ajouter un produit basique" }) + C.ligneAjout({ id: id("a"), indication: "Ajouter un article", apercu: "focus" }) }) },
]);

/* ============================== BOUTON ============================== */
const etatsBouton = (o) => [["Repos", {}], ["Survol", { apercu: "survol" }], ["Appui", { apercu: "appui" }], ["Focus", { apercu: "focus" }], ["Désactivé", { desactive: true }]]
  .map(([l, x]) => `<div class="cat-pile"><span class="cat-lg">${l}</span>${C.bouton({ ...o, ...x })}</div>`).join("");
section("bouton", "Bouton", "Ce qu'on touche est rond. Un seul bouton principal par écran.", [
  { titre: "Principal", statut: "retenu", d: 6, note: "Plein, à l'encre, en pilule : ajouter des plats, ajouter une recette, ajouter au menu, enregistrer. 52 px au téléphone, 44 à l'ordinateur.",
    html: () => `<div class="cat-grille">${etatsBouton({ libelle: "Ajouter des plats", variante: "principal", icone: "plus" })}<div class="cat-pile"><span class="cat-lg">En cours</span>${C.bouton({ libelle: "Enregistrement…", variante: "principal", enCours: true })}</div></div>${C.bouton({ libelle: "Ajouter au menu", variante: "principal", icone: "plus", pleine: true })}` },
  { titre: "Secondaire", statut: "retenu", d: 6, note: "Contour à l'encre, sur papier. Petit (40 / 36) dans les en-têtes, mini (32) pour « Choisir l'enseigne » à l'ordinateur.",
    html: () => `<div class="cat-grille">${etatsBouton({ libelle: "Ajouter les basiques", icone: "plus" })}</div><div class="cat-rang">${C.bouton({ libelle: "Retirer les articles pris", taille: "petit" })}${C.bouton({ libelle: "Retirer les articles pris", taille: "petit", desactive: true })}${choisir(true)}${C.bouton({ libelle: "Se déconnecter", icone: "sortie" })}</div>` },
  { titre: "Icône seule", statut: "retenu", d: 6, note: "Rond, avec un libellé accessible. Contour (« + »), plein (« ✓ », au menu), nu (barre de la fiche), petit (36 visibles, 44 tactiles, dans une ligne).",
    html: () => `<div class="cat-rang">${C.boutonIcone({ icone: "plus", libelle: "Ajouter au menu" })}${C.boutonIcone({ icone: "coche", libelle: "Retirer du menu", trait: "plein" })}${C.boutonIcone({ icone: "tampon", libelle: "Cuisinée : couscous" })}${C.boutonIcone({ icone: "retour", libelle: "Retour", trait: "nu" })}${C.boutonIcone({ icone: "crayon", libelle: "Modifier", trait: "nu" })}${C.boutonIcone({ icone: "corbeille", libelle: "Supprimer", trait: "nu" })}${C.boutonIcone({ icone: "fermer", libelle: "Retirer pain au levain", trait: "nu", petit: true })}${C.boutonIcone({ icone: "monter", libelle: "Monter" })}${C.boutonIcone({ icone: "descendre", libelle: "Descendre" })}</div><div class="cat-rang"><span class="cat-lg">Survol · appui · focus</span>${C.boutonIcone({ icone: "plus", libelle: "Ajouter au menu", apercu: "survol" })}${C.boutonIcone({ icone: "plus", libelle: "Ajouter au menu", apercu: "appui" })}${C.boutonIcone({ icone: "plus", libelle: "Ajouter au menu", apercu: "focus" })}${C.boutonIcone({ icone: "coche", libelle: "Retirer du menu", trait: "plein", apercu: "survol" })}</div>` },
  { titre: "Lien", statut: "retenu", d: 6, note: "Souligné, sans bord : « Tout l'historique », « Choisir des plats », « Annuler », « Modifier le garde-manger ».",
    html: () => `<div class="cat-rang">${C.bouton({ libelle: "Tout l'historique", variante: "lien" })}${C.bouton({ libelle: "Choisir des plats", variante: "lien", apercu: "survol" })}${C.bouton({ libelle: "Annuler", variante: "lien", apercu: "focus" })}</div>` },
  { titre: "Segment du tri et puces", statut: "retenu", d: 6, note: "Le tri de la bibliothèque : deux choix, l'actif plein à l'encre. Les puces : le choix de l'enseigne.",
    html: () => `${C.segment({ libelle: "Trier", nom: id("tri"), actif: "az", options: [{ valeur: "az", texte: "A à Z" }, { valeur: "date", texte: "Dernière fois cuisinée" }] })}${C.segment({ libelle: "Trier", nom: id("tri"), actif: "date", apercu: "focus", options: [{ valeur: "az", texte: "A à Z" }, { valeur: "date", texte: "Dernière fois cuisinée" }] })}<div class="cat-rang">${ENSEIGNES.slice(0, 3).map((e, i) => C.bouton({ libelle: e.nom, variante: "puce", presse: i === 1 })).join("")}</div>` },
]);

/* ============================== CHAMP ============================== */
section("champ", "Champ", "Papier de la fiche, contour à l'encre, en pilule. Aucun texte d'aide ; l'erreur s'écrit sous le champ et dit quoi faire.", [
  { titre: "Recherche", statut: "retenu", d: 5, note: "Nom ou ingrédient, à chaque lettre tapée. Une croix efface la recherche. Libellé accessible : « Chercher une recette ».",
    html: () => ["", "focus", "saisie"].map((a) => `<span class="cat-lg">${a || "vide"}</span>${C.champ({ id: id("c"), libelle: "Chercher une recette", libelleMasque: true, icone: "recherche", indication: "Nom ou ingrédient", valeur: a === "saisie" ? "lentilles" : "", effacer: true, apercu: a === "focus" ? "focus" : undefined, role: "search" })}`).join("") },
  { titre: "Nom, avec libellé ; erreur", statut: "retenu", d: 5, note: "Le libellé au-dessus, le texte à 16 px (pas de zoom au téléphone). Erreur : contour plus épais à l'encre de l'erreur, repère « ! » et phrase.",
    html: () => C.champ({ id: id("c"), libelle: "Nom", valeur: "dal de lentilles corail" }) + C.champ({ id: id("c"), libelle: "Nom", erreur: "La recette a besoin d'un nom." }) + C.champ({ id: id("c"), libelle: "Nom du foyer", valeur: "La maison de Wazemmes", apercu: "focus" }) },
  { titre: "Ajouter un article (ordinateur)", statut: "retenu", d: 4, note: "Au téléphone, c'est la dernière ligne de la feuille ouverte ; à l'ordinateur, un champ et « Ajouter ».",
    html: () => `<div class="cat-rang" style="flex-wrap:nowrap"><div style="flex:1;min-width:0">${C.champ({ id: id("c"), libelle: "Ajouter un article", libelleMasque: true, indication: "Ajouter un article" })}</div>${C.bouton({ libelle: "Ajouter" })}</div>` },
  { titre: "Ingrédients : un par ligne", statut: "retenu", d: 7, note: "Une zone de texte sur des filets ; elle grandit avec la saisie. Une liste collée avec des virgules se découpe seule à l'enregistrement.",
    html: () => C.zoneIngredients({ id: id("z"), ingredients: ["lentilles corail", "lait de coco", "oignon", "ail"] }) },
]);

/* ============================== NAVIGATION ============================== */
section("navigation", "Navigation", "Standard pour chaque appareil : onglets en bas au téléphone, barre fine en haut à l'ordinateur, dans l'ordre Au menu, Courses, Recettes, Foyer.", [
  { titre: "Les quatre pages, chacune active", statut: "retenu", d: 12, nu: true,
    note: "L'entrée active prend l'encre, une graisse plus forte et un trait d'icône plus épais ; à l'ordinateur, un trait dessous.",
    html: () => C.PAGES.map(([cle]) => C.navigation({ active: cle })).join(`<div style="height:12px"></div>`) },
  { titre: "Survol et focus", statut: "retenu", d: 12, nu: true, note: "Survol sur Courses, focus sur Recettes.",
    html: () => C.navigation({ active: "au-menu", survol: "courses", focus: "recettes" }) },
  { titre: "Index A–Z (téléphone)", statut: "retenu", d: 2, note: "Sur le bord droit de Recettes ; les lettres sans recette restent pâles et inactives. Absent à l'ordinateur, avec le tri par date et pendant une recherche.",
    html: () => `<div style="display:flex;justify-content:flex-end">${C.indexAZ({ lettres: [...new Set(RECETTES.map((r) => r.nom[0].toLocaleUpperCase("fr-FR").normalize("NFD")[0]))] })}</div>` },
]);

/* ============================== PARTIES ============================== */
const pastilleNommee = (r, t = "posee") => `<div class="cat-pile" style="align-items:center;text-align:center">${C.pastille({ ingredients: r.ingredients, taille: t })}<span class="cat-lg" style="text-transform:none;letter-spacing:0">${r.nom}</span></div>`;
section("parties", "Parties", "La pastille, le tampon et l'onglet : des parties des composants, sans états propres.", [
  { titre: "Pastille : une par recette", statut: "retenu", d: 12,
    note: "Deux encres parmi six, floues et granuleuses, tirées des seuls ingrédients : la même partout, et sur tous les appareils.",
    html: () => `<div class="cat-grille" style="grid-template-columns:repeat(auto-fill,minmax(96px,1fr))">${RECETTES.slice(0, 18).map((r) => pastilleNommee(r)).join("")}</div>` },
  { titre: "Pastille : tailles", statut: "retenu", d: 8, note: "28 (posée petite), 36 (rangée), 40 (posée), 72 (ouverte au téléphone), 90 (ouverte à l'ordinateur).",
    html: () => `<div class="cat-rang" style="align-items:flex-end">${["petite", "rangee", "posee", "ouverte"].map((t) => C.pastille({ ingredients: BOURG.ingredients, taille: t })).join("")}</div>` },
  { titre: "Pastille : ingrédients très proches, identiques, aucun", statut: "retenu", d: 8,
    note: "Un ingrédient d'écart suffit à un tirage indépendant (cookies et cake à la vanille ne diffèrent que par le chocolat et la vanille). Mêmes ingrédients dans un autre ordre ou une autre casse : la même pastille. Sans ingrédient : toutes les recettes partagent une pastille, c'est accepté.",
    html: () => {
      const cookies = rec("cookies"), cake = rec("cake à la vanille");
      const melange = { nom: "cookies (ingrédients dans un autre ordre)", ingredients: [...cookies.ingredients].reverse().map((x) => x.toLocaleUpperCase("fr-FR")) };
      return `<div class="cat-grille" style="grid-template-columns:repeat(auto-fill,minmax(120px,1fr))">${[cookies, cake, melange, { nom: "salade du marché (aucun ingrédient)", ingredients: [] }, { nom: "pain perdu (aucun ingrédient)", ingredients: [] }].map((r) => pastilleNommee(r)).join("")}</div>`;
    } },
  { titre: "Tampon daté et « Au menu »", statut: "retenu", d: 6,
    note: "Rectangulaire, encre du tampon, capitales espacées, légèrement penché d'un angle différent, avec le grain d'un tampon encreur. L'année seulement quand ce n'est pas l'année en cours. Petit dans une fiche rangée.",
    html: () => `<div class="fiche-tampons" style="background:var(--couleur-fiche);padding:16px">${BOURG.tampons.map((d, i) => C.tamponDate({ date: d, aujourdhui: AUJ, angle: i })).join("")}</div><div class="cat-rang" style="background:var(--couleur-fiche);padding:12px 16px">${C.tampon({ texte: "Au menu", angle: 1, petit: true })}${C.tampon({ texte: "Au menu", angle: 2 })}</div>` },
  { titre: "Onglet : lettre, enseignes, « À répartir »", statut: "retenu", d: 6,
    note: "La forme de l'intercalaire. Trois teintes, les encres d'ambiance pleines (orange, jaune, rose), avec le texte à l'encre de nuit ; elles distinguent sans coder ; une enseigne garde toujours la sienne. Au téléphone, l'onglet actif prend le papier de la feuille.",
    html: () => `<div class="cat-rang" style="align-items:flex-end">${["B", "C", "E"].map((l, i) => C.onglet({ texte: l, forme: "lettre", teinte: i + 1 })).join("")}</div><div class="cat-rang" style="align-items:flex-end">${ENSEIGNES.slice(0, 3).map((e) => C.onglet({ texte: e.nom, compte: e.art.length, teinte: e.teinte })).join("")}${C.onglet({ texte: "À répartir", compte: 3, forme: "repartir" })}</div>${C.onglets({ liste: [{ texte: "Maraîcher Wazemmes", compte: 12, teinte: 1, actif: true }, { texte: "Parents Primeurs", compte: 6, teinte: 2, apercu: "survol" }, { texte: "Asie Nord", compte: 5, teinte: 3, apercu: "focus" }] })}` },
]);

/* ============================== AMBIANCE ============================== */
const ecranAmbiance = (cle) => {
  const encres = encresEcran(cle);
  return `<div style="position:relative;isolation:isolate;min-height:560px;padding:56px 16px 120px;display:flex;flex-direction:column;gap:16px">${C.ambiance({ encres, lieu: "haut", graine: cle })}${C.ambiance({ encres, lieu: "bas", graine: `${cle}-bas` })}<div><h1 class="titre-ecran">Au menu</h1><p class="compteur">4 à cuisiner</p></div><div class="table">${A_CUISINER.map((r) => C.fichePosee({ recette: r })).join("")}</div></div>`;
};
section("ambiance", "Ambiance", "Trois encres d'ambiance floues, superposées, avec du grain : des taches à fond perdu aux bords de l'écran, et le halo derrière la fiche ouverte. La règle des trois encres : hors pastilles, un écran n'en imprime pas plus de trois.", [
  { titre: "Taches à fond perdu", statut: "retenu", d: 12, nu: true,
    note: "Un groupe en haut à droite, un autre en bas à gauche, coupés par le cadre ; ils restent en place et la liste défile par-dessus. Le placement fin par écran se règle dans l'application. En sombre, les encres sont à moitié d'intensité.",
    html: () => ecranAmbiance("au-menu") },
  { titre: "Halo de la fiche ouverte", statut: "retenu", d: 7, nu: true,
    note: "Ses couleurs viennent de la pastille de la fiche, plus une encre chaude ; quand la fiche est ouverte, ce sont les trois encres de tout l'écran.",
    html: () => `<div style="padding:56px 28px">${C.ficheOuverte({ recette: rec("bo bun tofu"), statut: "menu", aujourdhui: AUJ, maxTampons: 0 })}</div>` },
]);

/* ============================== ÉTATS ============================== */
const vides = [
  ["Au menu", "Aucun plat au menu.", C.bouton({ libelle: "Ajouter des plats", variante: "principal", icone: "plus" })],
  ["Recettes (nouveau foyer)", "Aucune recette pour l'instant.", C.bouton({ libelle: "Ajouter une recette", variante: "principal", icone: "plus" })],
  ["Courses", "La liste de courses est vide.", C.bouton({ libelle: "Choisir des plats", variante: "lien" }) + C.bouton({ libelle: "Ajouter les basiques", icone: "plus" })],
  ["Historique", "Aucun plat cuisiné pour l'instant.", ""],
];
section("etats", "États communs", "Les états de l'onglet États des wireframes, avec les composants du design system. Un état ne se dit jamais par la couleur seule.", [
  { titre: "Vide", statut: "retenu", d: 5, note: "Une ligne et une action. Le texte est à l'encre pleine : il est posé sur la table.",
    html: () => vides.map(([l, t, a]) => `<span class="cat-lg">${l}</span>${C.vide({ texte: t, actions: a })}`).join("") },
  { titre: "Recherche sans résultat", statut: "retenu", d: 5, note: "Le compte de l'en-tête passe à « 0 sur 26 ».",
    html: () => C.champ({ id: id("s"), libelle: "Chercher une recette", libelleMasque: true, icone: "recherche", valeur: "tofu soyeux", effacer: true }) + C.vide({ texte: "Aucune recette avec « tofu soyeux ».", actions: C.bouton({ libelle: "Effacer la recherche" }) }) },
  { titre: "Chargement", statut: "retenu", d: 5, note: "Au premier affichage : la forme des fiches, immobile, sans animation tournante ; « Chargement » pour les lecteurs d'écran.",
    html: () => C.squelette({ rangees: 4 }) },
  { titre: "En cours", statut: "retenu", d: 5, note: "Un bouton qui attend le serveur : libellé au présent, désactivé, une seule fois cliquable. Les gestes simples s'affichent tout de suite, sans état « en cours ».",
    html: () => C.bouton({ libelle: "Enregistrement…", variante: "principal", enCours: true, pleine: true }) },
  { titre: "Erreur", statut: "retenu", d: 5, note: "Bordeaux, icône « ! », contour de 2 px. Au-dessus du bouton principal pour un enregistrement ; jusqu'au geste suivant pour un changement perdu.",
    html: () => C.message({ ton: "erreur", texte: "La recette n'a pas été enregistrée. Merci de réessayer." }) + C.message({ ton: "erreur", texte: "Le dernier changement n'a pas été enregistré.", action: C.bouton({ libelle: "Réessayer", taille: "mini" }) }) },
  { titre: "Avertissement", statut: "ajoute", d: 5, note: "Ocre, icône triangle. Aucun écran n'en montre encore ; l'exemple est une piste pour la synchronisation (étape 9).",
    html: () => C.message({ ton: "avertissement", texte: "La liste n'est plus à jour sur cet appareil.", action: C.bouton({ libelle: "Recharger", taille: "mini" }) }) },
  { titre: "Confirmation en place", statut: "retenu", d: 5, note: "À l'endroit du bouton touché, sans boîte par-dessus la page : la phrase, l'action nommée en entier, « Garder » ou « Annuler ». Le focus va sur la phrase ; Échap referme.",
    html: () => { const p = F.retirerPris(5, 47); return C.confirmation({ phrase: "La recette et ses tampons seront supprimés.", oui: "Supprimer la recette" }) + C.confirmation({ phrase: "Les 5 produits d'Asie Nord repassent « À répartir ».", oui: "Supprimer l'enseigne" }) + C.confirmation({ phrase: p.phrase, oui: p.action, non: "Annuler" }); } },
  { titre: "Confirmation brève", statut: "retenu", d: 5, note: "Vert sapin, coche. Seulement quand le résultat n'est pas sous les yeux ; en bas, au-dessus du bouton principal, 4 secondes, lue par les lecteurs d'écran.",
    html: () => C.message({ ton: "confirmation", texte: "Recette supprimée." }) + C.message({ ton: "confirmation", texte: F.basiquesAjoutes(2) }) },
  { titre: "Plat cuisiné, au menu, onglet actif", statut: "retenu", d: 7, note: "Les états des gestes : le tampon du jour sur un plat cuisiné, le tampon « Au menu » et « ✓ » sur une recette au menu, le papier de la feuille sur l'onglet actif.",
    html: () => `<div class="table">${C.fichePosee({ recette: rec("couscous") })}${C.fichePosee({ recette: rec("couscous"), petite: true, date: AUJ, aujourdhui: AUJ, angle: 2 })}</div>${C.ficheRangee({ recette: rec("banh bao"), aujourdhui: AUJ })}${C.ficheRangee({ recette: rec("bo bun tofu"), aujourdhui: AUJ })}` },
]);

/* ============================== MOUVEMENT ============================== */
const MOUVEMENTS = [["Le tampon qui se pose", "--duree-tampon", "--courbe-sortie-expo"], ["Le trait qui barre", "--duree-trait", "--courbe-sortie-quart"], ["La fiche qui sort", "--duree-fiche-sortie", "--courbe-sortie-expo"], ["La fiche qui retourne", "--duree-fiche-retour", "--courbe-entree-quart"], ["La confirmation en place", "--duree-confirmation", "--courbe-sortie-quart"], ["Le bandeau bref", "--duree-bandeau", "--courbe-sortie-quart"], ["Survol, appui", "--duree-instant", "--courbe-sortie-quart"]];
section("mouvement", "Mouvement", "Bref et franc : un seul mouvement par action, parti d'un état déjà visible, sans rebond. Quand l'appareil demande moins d'animations, toutes les durées passent à 0 : tout change d'un coup.", [
  { titre: "Durées et courbes", statut: "retenu", d: 8, une: true,
    html: () => `<div class="cat-tableau-defile"><table class="cat-tableau"><thead><tr><th>Geste</th><th>Durée</th><th>Courbe</th></tr></thead><tbody>${MOUVEMENTS.map(([g, d, c]) => `<tr><td>${g}</td><td><code>${d}</code> <span data-jeton="${d}"></span></td><td><code>${c}</code></td></tr>`).join("")}</tbody></table></div>` },
  { titre: "Le tampon qui se pose", statut: "retenu", d: 6, rejouer: true, note: "Échelle 1,12 → 1 et opacité, l'angle déjà penché ; une seule fois.",
    html: () => `<div class="table">${C.fichePosee({ recette: rec("couscous"), petite: true, date: AUJ, aujourdhui: AUJ, angle: 2, nouveau: true })}</div><div class="fiche-tampons" style="background:var(--couleur-fiche);padding:12px">${C.tamponDate({ date: AUJ, aujourdhui: AUJ, angle: 0, nouveau: true })}${C.tamponDate({ date: "2026-10-12", aujourdhui: AUJ, angle: 1 })}</div>` },
  { titre: "Le trait qui barre", statut: "retenu", d: 4, rejouer: "trait", note: "Tracé de gauche à droite, le mot pâlit en même temps. Toucher une ligne le rejoue aussi.",
    html: () => C.feuille({ lignes: ["champignons de paris", "œufs bio"].map((n, i) => C.ligneArticle({ id: id("m"), nom: n, basique: i === 1 })).join("") }) },
  { titre: "La fiche qui sort de la boîte, et qui y retourne", statut: "retenu", d: 7, nu: true, rejouer: "fiche", note: "Elle monte de 24 px (12 à l'ordinateur) et apparaît ; elle retourne par le chemin inverse, plus vite. « Rejouer » la renvoie dans la boîte, puis l'en ressort.",
    html: () => `<div style="padding:40px 16px">${C.ficheOuverte({ recette: BOURG, statut: "menu", aujourdhui: AUJ, maxTampons: 3, mouvement: "sortie" })}</div>` },
  { titre: "La confirmation en place, le bandeau bref", statut: "retenu", d: 5, rejouer: true,
    html: () => C.confirmation({ phrase: "La recette et ses tampons seront supprimés.", oui: "Supprimer la recette" }) + C.message({ ton: "confirmation", texte: "Recette supprimée.", mouvement: "arrivee" }) },
]);

/* ============================== FORMATS ============================== */
const EX = [
  ["dateCourte(\"2026-11-12\")", F.dateCourte("2026-11-12", AUJ)],
  ["dateCourte(\"2025-07-13\")", F.dateCourte("2025-07-13", AUJ)],
  ["derniereFois(\"2026-10-12\")", F.derniereFois("2026-10-12", { aujourdhui: AUJ })],
  ["derniereFois(null)", F.derniereFois(null, { aujourdhui: AUJ })],
  ["derniereFois(\"2026-09-14\", { tri })", F.derniereFois("2026-09-14", { aujourdhui: AUJ, tri: true })],
  ["derniereFois(\"2026-11-14\", { tri })", F.derniereFois("2026-11-14", { aujourdhui: AUJ, tri: true })],
  ["moisHistorique(\"2026-11-02\")", F.moisHistorique("2026-11-02", AUJ)],
  ["moisHistorique(\"2025-12-20\")", F.moisHistorique("2025-12-20", AUJ)],
  ["enleverTampon(\"2026-11-19\")", F.enleverTampon("2026-11-19", AUJ)],
  ["surTotal(4, 45)", F.surTotal(4, 45)],
  ["aCuisiner(4) · aCuisiner(0)", `${F.aCuisiner(4)} · ${F.aCuisiner(0)}`],
  ["nombreRecettes(26 · 1 · 0)", `${F.nombreRecettes(26)} · ${F.nombreRecettes(1)} · ${F.nombreRecettes(0)}`],
  ["platsCuisines(58 · 1 · 0)", `${F.platsCuisines(58)} · ${F.platsCuisines(1)} · ${F.platsCuisines(0)}`],
  ["basiquesAjoutes(2)", F.basiquesAjoutes(2)],
  ["retirerPris(5, 47)", Object.values(F.retirerPris(5, 47)).join(" / ")],
  ["minuscules(\"  Champignons de  Paris \")", F.minuscules("  Champignons de  Paris ")],
  ["decouperIngredients(\"Oignon, Ail\\nail\\n\\nCarottes\")", F.decouperIngredients("Oignon, Ail\nail\n\nCarottes").join(" | ")],
  ["grainePastille([\"Pois Chiches\", \"Œufs\"])", grainePastille(["Pois Chiches", "Œufs"])],
  ["tiragePastille(cookies)", (() => { const p = tiragePastille(rec("cookies").ingredients); return `${p.encreGrand} et ${p.encrePetit}, grain ${p.grain}`; })()],
];
section("formats", "Formats", "js/formats.js : dates au jour, mois de l'historique, compteurs, casse, typographie française (espaces insécables). Résultats calculés dans la page, au 19 novembre 2026.", [
  { titre: "Exemples", statut: "retenu", d: 9, une: true,
    html: () => `<div class="cat-tableau-defile"><table class="cat-tableau cat-formats"><thead><tr><th>Appel</th><th>Résultat</th></tr></thead><tbody>${EX.map(([a, r]) => `<tr><td><code>${C.esc(a)}</code></td><td>${C.esc(r)}</td></tr>`).join("")}</tbody></table></div>` },
]);

/* ==========================================================================
   Rendu
   ========================================================================== */
const etat = { section: "valeurs", dev: "m", montrer: "deux", ralenti: false };
try { Object.assign(etat, JSON.parse(localStorage.getItem("ds-veggie") || "{}")); } catch { /* stockage indisponible */ }
const garder = () => { try { localStorage.setItem("ds-veggie", JSON.stringify({ dev: etat.dev, montrer: etat.montrer })); } catch { /* rien */ } };
const colW = (s) => s * 90 + (s - 1) * 24;
const SCHEMAS = [["clair", "Clair"], ["sombre", "Sombre"]];

function planches(sp) {
  const zone = (h) => (etat.dev === "d" ? `<div class="cat-zone" style="max-width:${colW(sp.d ?? 5)}px">${h}</div>` : `<div class="cat-zone">${h}</div>`);
  if (sp.une) {
    /* Les tableaux de valeurs : une seule planche, dans le thème de la page */
    return `<div class="cat-defile">${sp.html()}</div>`;
  }
  return `<div class="cat-paire" data-appareil="${etat.dev}">${SCHEMAS.map(([s, l]) => `<figure class="cat-planche" data-schema="${s}"><figcaption>${l} · ${etat.dev === "m" ? "téléphone" : "ordinateur"}</figcaption><div class="cat-defile"><div class="ecran cat-ecran" data-schema="${s}"${sp.nu ? ' data-cadre="nu"' : ""}>${zone(sp.html())}</div></div></figure>`).join("")}</div>`;
}

function specimenHTML(sp, i) {
  return `<section class="cat-specimen" data-i="${i}"><header><h3>${sp.titre}</h3><span class="cat-statut" data-statut="${sp.statut}">${STATUTS[sp.statut]}</span>${sp.rejouer ? `<button type="button" class="cat-rejouer" data-rejouer="${i}">Rejouer</button>` : ""}</header>${sp.note ? `<p class="cat-note">${F.typo(sp.note)}</p>` : ""}<div class="cat-planches">${planches(sp)}</div></section>`;
}

function rendre() {
  const s = S.find((x) => x.id === etat.section) || S[0];
  document.querySelectorAll(".cat-sections a").forEach((a) => { if (a.dataset.section === s.id) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
  document.querySelectorAll("[data-dev]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.dev === etat.dev)));
  document.querySelectorAll("[data-montrer]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.montrer === etat.montrer)));
  document.body.dataset.montrer = etat.montrer;
  const vue = document.getElementById("cat-vue");
  vue.innerHTML = `<div class="cat-section-tete"><h2>${s.nom}</h2><p>${F.typo(s.intro)}</p>${s.id === "mouvement" ? commandesMouvement() : ""}</div>` + s.specimens.map(specimenHTML).join("");
  appliquerRalenti(vue, s.id === "mouvement" && etat.ralenti);
  if (s.id === "valeurs") mesurerContrastes();
  if (s.id === "mouvement") lireDurees();
}

/* ---------- Mouvement : ralenti, réduction des animations ---------- */
/* Les durées déclarées dans tokens.css (hors de la requête « moins d'animations ») */
function dureesDeBase() {
  const d = {};
  const visiter = (regles) => {
    for (const r of regles) {
      if (r instanceof CSSMediaRule) continue;
      if (r.cssRules) visiter(r.cssRules);
      if (r.selectorText === ":root" && r.style) for (const p of r.style) if (p.startsWith("--duree-")) d[p] = r.style.getPropertyValue(p).trim();
    }
  };
  for (const feuille of document.styleSheets) { try { visiter(feuille.cssRules); } catch { /* feuille d'un autre domaine */ } }
  return d;
}
const reduit = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function commandesMouvement() {
  return `<div class="cat-commande" role="group" aria-label="Vitesse"><span>Vitesse</span>`
    + `<button type="button" class="bouton" data-variante="puce" data-ralenti="non" aria-pressed="${!etat.ralenti}">Réelle</button>`
    + `<button type="button" class="bouton" data-variante="puce" data-ralenti="oui" aria-pressed="${etat.ralenti}">Ralentie × 4</button></div>`
    + (reduit() ? `<p class="cat-alerte">La réduction des animations est active sur cet appareil : à vitesse réelle, les gestes changent d'un coup, comme prévu. « Ralentie × 4 » les montre quand même.</p>` : "");
}
function appliquerRalenti(el, oui) {
  for (const [p, v] of Object.entries(dureesDeBase())) {
    if (oui) el.style.setProperty(p, `calc(${v} * 4)`); else el.style.removeProperty(p);
  }
}

/* ---------- Contrastes mesurés sur les couleurs rendues ---------- */
function lireCouleur(css) {
  const n = css.match(/[\d.]+/g)?.map(Number) || [0, 0, 0];
  if (css.startsWith("color(")) return { r: n[0] * 255, g: n[1] * 255, b: n[2] * 255, a: n[3] ?? 1 };
  return { r: n[0], g: n[1], b: n[2], a: n[3] ?? 1 };
}
const surFond = (c, f) => ({ r: c.r * c.a + f.r * (1 - c.a), g: c.g * c.a + f.g * (1 - c.a), b: c.b * c.a + f.b * (1 - c.a), a: 1 });
const lum = ({ r, g, b }) => [r, g, b].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
function mesurerContrastes() {
  const sonde = document.createElement("div");
  document.body.append(sonde);
  const lire = (role, schema) => { sonde.style.cssText = `color-scheme:${schema === "clair" ? "light" : "dark"};background:var(--couleur-${role})`; return lireCouleur(getComputedStyle(sonde).backgroundColor); };
  document.querySelectorAll("[data-contrastes] tr[data-texte]").forEach((tr) => {
    for (const schema of ["clair", "sombre"]) {
      const fiche = lire("fiche", schema);
      const fond = surFond(lire(tr.dataset.fond, schema), fiche);
      const texte = surFond(lire(tr.dataset.texte, schema), fond);
      const v = ratio(texte, fond);
      tr.querySelector(`[data-mesure="${schema}"]`).innerHTML = `<span class="${v >= 4.5 ? "cat-ok" : "cat-ko"}">${v.toFixed(1).replace(".", ",")}:1 ${v >= 4.5 ? "AA" : "sous AA"}</span>`;
    }
  });
  sonde.remove();
}
function lireDurees() {
  const base = dureesDeBase();
  document.querySelectorAll("[data-jeton]").forEach((el) => { el.textContent = `(${base[el.dataset.jeton] ?? ""})`; });
}

/* ---------- Commandes ---------- */
document.querySelector(".cat-sections").innerHTML = S.map((s) => `<a href="#${s.id}" data-section="${s.id}">${s.nom}</a>`).join("");
const depuisAdresse = () => { const h = location.hash.slice(1); if (S.some((s) => s.id === h)) etat.section = h; };
window.addEventListener("hashchange", () => { depuisAdresse(); rendre(); });
document.addEventListener("click", (e) => {
  const dev = e.target.closest("button[data-dev]");
  if (dev) { etat.dev = dev.dataset.dev; garder(); rendre(); return; }
  const m = e.target.closest("button[data-montrer]");
  if (m) { etat.montrer = m.dataset.montrer; garder(); rendre(); return; }
  const v = e.target.closest("button[data-ralenti]");
  if (v) { etat.ralenti = v.dataset.ralenti === "oui"; rendre(); return; }
  const r = e.target.closest("button[data-rejouer]");
  if (r) {
    const s = S.find((x) => x.id === etat.section);
    const sp = s.specimens[Number(r.dataset.rejouer)];
    const bloc = r.closest(".cat-specimen").querySelector(".cat-planches");
    if (sp.rejouer === "fiche") {
      const fiches = [...bloc.querySelectorAll('.fiche[data-position="ouverte"]')];
      fiches.forEach((f) => f.setAttribute("data-mouvement", "retour"));
      const attente = (parseFloat(getComputedStyle(fiches[0] ?? bloc).animationDuration) || 0) * 1000;
      setTimeout(() => { bloc.innerHTML = planches(sp); }, attente + 250);
      return;
    }
    bloc.innerHTML = planches(sp);
    if (sp.rejouer === "trait") setTimeout(() => bloc.querySelectorAll(".ligne input").forEach((i) => { i.checked = true; }), 250);
  }
  /* Les liens et boutons des composants ne mènent nulle part dans le catalogue */
  if (e.target.closest(".cat-ecran a, .cat-ecran button[type=submit]")) e.preventDefault();
});
document.addEventListener("submit", (e) => e.preventDefault());

depuisAdresse();
rendre();
