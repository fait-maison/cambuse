/* ==========================================================================
   L'état du foyer et ses règles (DESIGN.md, « Le menu et la liste »).
   Fonctions qui modifient l'état en place ; aucune n'écrit de HTML.
   Préfiguration de la logique de l'application, en attendant le cadrage
   technique (étape 9) : stockage, synchronisation et foyers n'y sont pas.
   ========================================================================== */
import { minuscules, decouperIngredients } from "./ds/js/formats.js";
import { normaliserIngredient } from "./ds/js/pastille.js";

/* Deux noms désignent le même article quand ils se normalisent pareil :
   « carotte » et « carottes », « Oignon » et « oignon ». */
const meme = (a, b) => normaliserIngredient(a) === normaliserIngredient(b);

export function creerEtat(d) {
  const e = {
    aujourdhui: d.aujourdhui,
    foyer: structuredClone(d.foyer),
    recettes: structuredClone(d.recettes),
    cuisines: structuredClone(d.cuisines),
    menu: [],
    enseignes: structuredClone(d.enseignes),
    basiques: [...d.basiques],
    garde: [...d.garde],
    articles: [], /* { id, nom, pris, enseigne, origines: [id de recette | "basique" | "main"] } */
    suivant: 1,
  };
  for (const id of d.menu) ajouterAuMenu(e, id);
  ajouterBasiques(e);
  for (const nom of d.aLaMain) ajouterArticle(e, nom);
  for (const nom of d.pris) { const a = e.articles.find((x) => meme(x.nom, nom)); if (a) a.pris = true; }
  return e;
}

/* ---------- Lectures ---------- */
export const recette = (e, id) => e.recettes.find((r) => r.id === id);
export const auMenu = (e, id) => e.menu.includes(id);
export const enseigne = (e, id) => e.enseignes.find((x) => x.id === id);
export const enseigneDe = (e, nom) => e.enseignes.find((x) => x.produits.some((p) => meme(p, nom)))?.id ?? null;
const aPrendre = (e, nom) => e.articles.find((a) => !a.pris && meme(a.nom, nom));
const dansGarde = (e, nom) => e.garde.some((g) => meme(g, nom));

/** Les fois où un plat a été cuisiné, les plus récentes d'abord. */
export const journal = (e) => [...e.cuisines].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
export const derniers = (e, n = 6) => journal(e).slice(0, n);
export const tampons = (e, id) => journal(e).filter((c) => c.recette === id).map((c) => c.date);
export const derniereFois = (e, id) => tampons(e, id)[0] ?? null;
export const parmiDerniers = (e, id) => derniers(e).some((c) => c.recette === id);

/** Une recette telle que les composants la lisent. */
export const pourAffichage = (e, r) => ({ ...r, derniere: derniereFois(e, r.id), auMenu: auMenu(e, r.id), tampons: tampons(e, r.id) });

/** Le statut d'une recette pour son action du menu. */
export const statut = (e, id) => (auMenu(e, id) ? "menu" : parmiDerniers(e, id) ? "cuite" : "hors");

/** Les ingrédients des plats au menu laissés de côté grâce au garde-manger. */
export function laissesDeCote(e) {
  const l = [];
  for (const id of e.menu) for (const i of recette(e, id)?.ingredients ?? []) if (dansGarde(e, i) && !l.some((x) => meme(x, i))) l.push(i);
  return l;
}

/** Recherche dans les noms et les ingrédients ; tri A–Z ou par dernière fois cuisinée. */
export function bibliotheque(e, { recherche = "", tri = "az" } = {}) {
  const q = normaliserIngredient(recherche);
  let l = e.recettes.map((r) => {
    if (!q) return { r };
    if (normaliserIngredient(r.nom).includes(q)) return { r };
    const avec = r.ingredients.find((i) => normaliserIngredient(i).includes(q));
    return avec ? { r, avec } : null;
  }).filter(Boolean);
  const az = (a, b) => a.r.nom.localeCompare(b.r.nom, "fr");
  if (tri === "date") {
    const d = (x) => derniereFois(e, x.r.id) ?? "";
    l.sort((a, b) => (d(a) < d(b) ? -1 : d(a) > d(b) ? 1 : az(a, b)));
  } else l.sort(az);
  return l;
}

/* ---------- Le menu et la liste ---------- */
function nouvelArticle(e, nom, origine, ens) {
  const a = { id: `a${e.suivant++}`, nom, pris: false, enseigne: ens ?? enseigneDe(e, nom), origines: [origine] };
  e.articles.push(a);
  return a;
}

/** Ajoute les ingrédients d'un plat : sauf ceux du garde-manger et ceux déjà à prendre. */
function ajouterIngredients(e, id) {
  for (const nom of recette(e, id).ingredients) {
    if (dansGarde(e, nom)) continue;
    const a = aPrendre(e, nom);
    if (a) { if (!a.origines.includes(id)) a.origines.push(id); } else nouvelArticle(e, nom, id);
  }
}

/** Retire ses ingrédients encore à prendre qui ne servent à rien d'autre ; les articles pris restent. */
function retirerIngredients(e, id) {
  e.articles = e.articles.filter((a) => {
    if (!a.origines.includes(id)) return true;
    a.origines = a.origines.filter((o) => o !== id);
    return a.pris || a.origines.length > 0;
  });
}

export function ajouterAuMenu(e, id) {
  if (auMenu(e, id)) return;
  e.menu.push(id);
  ajouterIngredients(e, id);
}
export function retirerDuMenu(e, id) {
  e.menu = e.menu.filter((x) => x !== id);
  retirerIngredients(e, id);
}
/** « Cuisinée » : le tampon du jour ; le plat quitte le menu ; la liste ne bouge pas. */
export function marquerCuisinee(e, id) {
  e.menu = e.menu.filter((x) => x !== id);
  e.cuisines.push({ recette: id, date: e.aujourdhui });
}
/** La croix d'un tampon l'enlève. Si c'était le dernier tampon de la recette et qu'il compte
    parmi les 6 derniers plats cuisinés (un « Cuisinée » à corriger), le plat revient au menu.
    La liste de courses ne bouge pas. */
export function enleverTampon(e, id, date) {
  const c = e.cuisines.find((x) => x.recette === id && x.date === date);
  if (!c) return;
  const remettre = tampons(e, id)[0] === date && derniers(e).includes(c);
  e.cuisines.splice(e.cuisines.indexOf(c), 1);
  if (remettre && !auMenu(e, id)) e.menu.push(id);
}

/** « Ajouter les basiques » : ceux qui ne sont pas déjà à prendre. Rend le nombre ajouté. */
export function ajouterBasiques(e) {
  let n = 0;
  for (const nom of e.basiques) {
    const a = aPrendre(e, nom);
    if (a) { if (!a.origines.includes("basique")) a.origines.push("basique"); continue; }
    nouvelArticle(e, nom, "basique");
    n++;
  }
  return n;
}
export const basiquesTousAPrendre = (e) => e.basiques.every((b) => aPrendre(e, b));
export const estBasique = (e, a) => e.basiques.some((b) => meme(b, a.nom));

/** Un article ajouté à la main. Déjà à prendre : rien n'est ajouté, la ligne existante est rendue. */
export function ajouterArticle(e, saisie, ens) {
  const nom = minuscules(saisie);
  if (!nom) return {};
  const deja = aPrendre(e, nom);
  if (deja) return { deja };
  const a = nouvelArticle(e, nom, "main", ens);
  if (ens) rattacher(e, nom, ens);
  return { article: a };
}
export function basculerPris(e, id) { const a = e.articles.find((x) => x.id === id); if (a) a.pris = !a.pris; }
export function retirerPris(e) { const n = e.articles.filter((a) => a.pris).length; e.articles = e.articles.filter((a) => !a.pris); return n; }

/** L'enseigne choisie pour un article est retenue (« ce qu'on y achète »). */
function rattacher(e, nom, ens) {
  for (const x of e.enseignes) x.produits = x.produits.filter((p) => !meme(p, nom));
  enseigne(e, ens)?.produits.push(nom);
}
export function choisirEnseigne(e, idArticle, ens) {
  const a = e.articles.find((x) => x.id === idArticle);
  if (!a) return;
  a.enseigne = ens;
  rattacher(e, a.nom, ens);
}

/* ---------- Recettes ---------- */
/** Enregistre une saisie : nom et ingrédients en minuscules, liste découpée. Rend l'id. */
export function enregistrerRecette(e, { id, nom, texte }) {
  const propre = { nom: minuscules(nom), ingredients: decouperIngredients(texte) };
  if (id) {
    const menu = auMenu(e, id);
    if (menu) retirerIngredients(e, id);
    Object.assign(recette(e, id), propre);
    if (menu) ajouterIngredients(e, id);
    return id;
  }
  const nouveau = { id: `r${Date.now().toString(36)}`, ...propre };
  e.recettes.push(nouveau);
  return nouveau.id;
}
/** Supprime la recette et ses tampons ; au menu, ses ingrédients à prendre partent. */
export function supprimerRecette(e, id) {
  if (auMenu(e, id)) retirerDuMenu(e, id);
  e.recettes = e.recettes.filter((r) => r.id !== id);
  e.cuisines = e.cuisines.filter((c) => c.recette !== id);
}

/* ---------- Foyer ---------- */
export function nommerFoyer(e, nom) { e.foyer.nom = String(nom).trim().replace(/\s+/g, " "); }
function ajouterA(liste, saisie) { const nom = minuscules(saisie); if (nom && !liste.some((x) => meme(x, nom))) liste.push(nom); }
/** Un nouveau produit basique rejoint aussi la liste de courses, s'il n'y est pas déjà à prendre. */
export function ajouterBasique(e, s) {
  const nom = minuscules(s);
  if (!nom || e.basiques.some((x) => meme(x, nom))) return;
  e.basiques.push(nom);
  const a = aPrendre(e, nom);
  if (a) { if (!a.origines.includes("basique")) a.origines.push("basique"); } else nouvelArticle(e, nom, "basique");
}
export const retirerBasique = (e, nom) => { e.basiques = e.basiques.filter((x) => x !== nom); };
export const ajouterGarde = (e, s) => ajouterA(e.garde, s);
export const retirerGarde = (e, nom) => { e.garde = e.garde.filter((x) => x !== nom); };

export function ajouterEnseigne(e, saisie) {
  const nom = String(saisie).trim().replace(/\s+/g, " ");
  if (!nom) return null;
  const id = `e${Date.now().toString(36)}`;
  e.enseignes.push({ id, nom, teinte: (e.enseignes.length % 6) + 1, produits: [] });
  return id;
}
export function renommerEnseigne(e, id, nom) { const x = enseigne(e, id); if (x && nom.trim()) x.nom = nom.trim().replace(/\s+/g, " "); }
export function deplacerEnseigne(e, id, sens) {
  const i = e.enseignes.findIndex((x) => x.id === id), j = i + sens;
  if (i < 0 || j < 0 || j >= e.enseignes.length) return;
  [e.enseignes[i], e.enseignes[j]] = [e.enseignes[j], e.enseignes[i]];
}
/** Supprimer une enseigne : ses produits repassent « À répartir », dans la liste comme dans les rattachements. */
export function supprimerEnseigne(e, id) {
  e.enseignes = e.enseignes.filter((x) => x.id !== id);
  for (const a of e.articles) if (a.enseigne === id) a.enseigne = null;
}
export function ajouterProduit(e, id, saisie) { const nom = minuscules(saisie); if (nom) rattacher(e, nom, id); for (const a of e.articles) if (meme(a.nom, nom)) a.enseigne = id; }
export function retirerProduit(e, id, nom) {
  const x = enseigne(e, id);
  if (x) x.produits = x.produits.filter((p) => p !== nom);
  for (const a of e.articles) if (a.enseigne === id && meme(a.nom, nom)) a.enseigne = null;
}
