/* ==========================================================================
   La liste de courses : des articles stockés, avec leur état, leur enseigne
   et leurs origines (DESIGN.md, « Le menu et la liste »).
   Chaque fonction de geste reçoit une copie de l'état (e), ses paramètres (p)
   et le contexte (c : jour, personne, nouvelId) ; elle rend son résultat.
   ========================================================================== */
import { minuscules } from "../design-system/js/formats.js";
import { meme, recette, enseigne, article, enseigneDe, aPrendre, dansGarde } from "./etat.js";

export const INTROUVABLE = { ok: false, erreur: "introuvable" };
export const INVALIDE = { ok: false, erreur: "invalide" };

const memeOrigine = (a, b) => a.type === b.type && a.recette === b.recette;
const ajouterOrigine = (a, o) => { if (!a.origines.some((x) => memeOrigine(x, o))) a.origines.push(o); };

export function nouvelArticle(e, c, nom, origine, ens) {
  const a = { id: c.nouvelId(), nom, pris: false, enseigne: ens ?? enseigneDe(e, nom), origines: [origine] };
  e.articles.push(a);
  return a;
}

/** Un ingrédient d'un plat rejoint la liste, sauf s'il est au garde-manger ; déjà à prendre, l'origine s'y ajoute. */
export function ajouterIngredient(e, c, id, nom) {
  if (dansGarde(e, nom)) return;
  const o = { type: "recette", recette: id };
  const a = aPrendre(e, nom);
  if (a) ajouterOrigine(a, o); else nouvelArticle(e, c, nom, o);
}

/** Ajoute les ingrédients d'un plat : sauf ceux du garde-manger et ceux déjà à prendre (l'origine s'y ajoute). */
export function ajouterIngredients(e, c, id) {
  for (const nom of recette(e, id).ingredients) ajouterIngredient(e, c, id, nom);
}

/** Retire ses ingrédients encore à prendre qui ne servent à rien d'autre ; les articles pris restent. */
export function retirerIngredients(e, id) {
  e.articles = e.articles.filter((a) => {
    if (!a.origines.some((o) => o.recette === id)) return true;
    a.origines = a.origines.filter((o) => o.recette !== id);
    return a.pris || a.origines.length > 0;
  });
}

/** Un basique rejoint la liste, sauf s'il y est déjà à prendre (l'origine « basique » s'y ajoute). Rend vrai s'il est ajouté. */
export function ajouterUnBasique(e, c, nom) {
  const a = aPrendre(e, nom);
  if (a) { ajouterOrigine(a, { type: "basique" }); return false; }
  nouvelArticle(e, c, nom, { type: "basique" });
  return true;
}

/** L'enseigne choisie pour un produit est retenue (« ce qu'on y achète »), et lui seule. */
export function rattacher(e, nom, ens) {
  for (const x of e.enseignes) x.produits = x.produits.filter((p) => !meme(p, nom));
  enseigne(e, ens)?.produits.push(nom);
}

/* ---------- Gestes ---------- */

/** « Ajouter les basiques » : ceux qui ne sont pas déjà à prendre. */
export function ajouterBasiques(e, p, c) {
  let ajoutes = 0;
  for (const nom of e.basiques) if (ajouterUnBasique(e, c, nom)) ajoutes++;
  return { ok: true, ajoutes };
}

/** Un article ajouté à la main. Déjà à prendre : rien n'est ajouté, la ligne existante est désignée. */
export function ajouterArticle(e, p, c) {
  const nom = minuscules(p.nom);
  if (!nom) return INVALIDE;
  if (p.enseigne && !enseigne(e, p.enseigne)) return INTROUVABLE;
  const deja = aPrendre(e, nom);
  if (deja) return { ok: true, deja: deja.id };
  const a = nouvelArticle(e, c, nom, { type: "main" }, p.enseigne || undefined);
  if (p.enseigne) rattacher(e, nom, p.enseigne);
  return { ok: true, article: a.id };
}

/** Prendre et reprendre disent l'état voulu : deux « prendre » du même article le laissent pris. */
const marquer = (pris) => (e, p) => {
  const a = article(e, p.article);
  if (!a) return INTROUVABLE;
  a.pris = pris;
  return { ok: true };
};
export const prendre = marquer(true);
export const reprendre = marquer(false);

/** « Retirer les articles pris ». */
export function retirerPris(e) {
  const retires = e.articles.filter((a) => a.pris).length;
  e.articles = e.articles.filter((a) => !a.pris);
  return { ok: true, retires };
}

/** L'article change d'enseigne ; le produit est rattaché à cette enseigne et détaché des autres. */
export function choisirEnseigne(e, p) {
  const a = article(e, p.article);
  if (!a || !enseigne(e, p.enseigne)) return INTROUVABLE;
  a.enseigne = p.enseigne;
  rattacher(e, a.nom, p.enseigne);
  return { ok: true };
}
