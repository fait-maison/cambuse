/* ==========================================================================
   Le foyer : produits basiques, garde-manger, enseignes et ce qu'on y achète.
   ========================================================================== */
import { minuscules } from "../design-system/js/formats.js";
import { meme, enseigne, recette } from "./etat.js";
import { INTROUVABLE, INVALIDE, ajouterUnBasique, ajouterIngredient, rattacher } from "./liste.js";

const nomEnseigne = (s) => String(s ?? "").trim().replace(/\s+/g, " ");

/** Un nouveau produit basique rejoint aussi la liste de courses, s'il n'y est pas déjà à prendre. */
export function ajouterBasique(e, p, c) {
  const nom = minuscules(p.nom);
  if (!nom) return INVALIDE;
  if (e.basiques.some((x) => meme(x, nom))) return { ok: true };
  e.basiques.push(nom);
  ajouterUnBasique(e, c, nom);
  return { ok: true };
}
export function retirerBasique(e, p) {
  if (!e.basiques.some((x) => meme(x, p.nom))) return INTROUVABLE;
  e.basiques = e.basiques.filter((x) => !meme(x, p.nom));
  return { ok: true };
}

/** Ajouter au garde-manger, au rayon sec (par défaut) ou frais ; déjà au garde-manger, le produit
    change de rayon. L'ingrédient quitte aussitôt la liste de courses s'il y est à prendre
    (quelle que soit son origine) ; un article déjà pris reste jusqu'à « Retirer les articles pris ». */
export function ajouterGarde(e, p) {
  const nom = minuscules(p.nom);
  if (!nom) return INVALIDE;
  const rayon = p.rayon ?? "sec";
  const deja = e.garde.find((x) => meme(x.nom, nom));
  if (deja) deja.rayon = rayon; else e.garde.push({ nom, rayon });
  const avant = e.articles.length;
  e.articles = e.articles.filter((a) => a.pris || !meme(a.nom, nom));
  return { ok: true, retires: avant - e.articles.length };
}

/** Retirer du garde-manger : l'ingrédient rejoint la liste s'il sert à un plat au menu. */
export function retirerGarde(e, p, c) {
  if (!e.garde.some((x) => meme(x.nom, p.nom))) return INTROUVABLE;
  e.garde = e.garde.filter((x) => !meme(x.nom, p.nom));
  for (const id of e.menu) {
    const ingredient = recette(e, id)?.ingredients.find((i) => meme(i, p.nom));
    if (ingredient) ajouterIngredient(e, c, id, ingredient);
  }
  return { ok: true };
}

/** Une enseigne : casse gardée, espaces réduits ; elle prend l'encre suivante des six. */
export function ajouterEnseigne(e, p, c) {
  const nom = nomEnseigne(p.nom);
  if (!nom) return INVALIDE;
  const id = c.nouvelId();
  e.enseignes.push({ id, nom, teinte: (e.enseignes.length % 6) + 1, produits: [] });
  return { ok: true, enseigne: id };
}
export function renommerEnseigne(e, p) {
  const x = enseigne(e, p.enseigne);
  if (!x) return INTROUVABLE;
  const nom = nomEnseigne(p.nom);
  if (nom) x.nom = nom;
  return { ok: true };
}
/** L'ordre de parcours : sens −1 (monter) ou +1 (descendre). */
export function deplacerEnseigne(e, p) {
  const i = e.enseignes.findIndex((x) => x.id === p.enseigne);
  if (i < 0) return INTROUVABLE;
  const j = i + p.sens;
  if (j >= 0 && j < e.enseignes.length) [e.enseignes[i], e.enseignes[j]] = [e.enseignes[j], e.enseignes[i]];
  return { ok: true };
}
/** Poser une enseigne à sa place dans l'ordre de parcours : juste après « apres », ou en tête sans lui
    (le glisser-déposer de Foyer, à l'ordinateur). */
export function placerEnseigne(e, p) {
  const x = enseigne(e, p.enseigne);
  if (!x || (p.apres && !enseigne(e, p.apres))) return INTROUVABLE;
  if (p.apres === p.enseigne) return { ok: true };
  e.enseignes = e.enseignes.filter((y) => y !== x);
  e.enseignes.splice(p.apres ? e.enseignes.findIndex((y) => y.id === p.apres) + 1 : 0, 0, x);
  return { ok: true };
}

/** Supprimer une enseigne : ses articles repassent « À répartir ». */
export function supprimerEnseigne(e, p) {
  if (!enseigne(e, p.enseigne)) return INTROUVABLE;
  e.enseignes = e.enseignes.filter((x) => x.id !== p.enseigne);
  for (const a of e.articles) if (a.enseigne === p.enseigne) a.enseigne = null;
  return { ok: true };
}

/** Ce qu'on achète dans l'enseigne ; les articles de ce nom suivent. */
export function ajouterProduit(e, p) {
  if (!enseigne(e, p.enseigne)) return INTROUVABLE;
  const nom = minuscules(p.nom);
  if (!nom) return INVALIDE;
  rattacher(e, nom, p.enseigne);
  for (const a of e.articles) if (meme(a.nom, nom)) a.enseigne = p.enseigne;
  return { ok: true };
}
export function retirerProduit(e, p) {
  const x = enseigne(e, p.enseigne);
  if (!x) return INTROUVABLE;
  x.produits = x.produits.filter((n) => !meme(n, p.nom));
  for (const a of e.articles) if (a.enseigne === p.enseigne && meme(a.nom, p.nom)) a.enseigne = null;
  return { ok: true };
}
