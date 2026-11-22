/* ==========================================================================
   Le menu et les plats cuisinés (DESIGN.md, « Le menu et la liste » ;
   PRODUCT.md, cas limites).
   ========================================================================== */
import { recette, auMenu, derniers } from "./etat.js";
import { INTROUVABLE, ajouterIngredients, retirerIngredients } from "./liste.js";

/** Le plat rejoint le menu ; ses ingrédients rejoignent la liste. Déjà au menu : rien. */
export function ajouterAuMenu(e, p, c) {
  if (!recette(e, p.recette)) return INTROUVABLE;
  if (auMenu(e, p.recette)) return { ok: true };
  e.menu.push(p.recette);
  ajouterIngredients(e, c, p.recette);
  return { ok: true };
}

export function retirerDuMenu(e, p) {
  if (!recette(e, p.recette)) return INTROUVABLE;
  e.menu = e.menu.filter((x) => x !== p.recette);
  retirerIngredients(e, p.recette);
  return { ok: true };
}

/** « Cuisinée » : le tampon du jour, avec la personne ; le plat quitte le menu ; la liste ne bouge pas. */
export function marquerCuisinee(e, p, c) {
  if (!recette(e, p.recette)) return INTROUVABLE;
  e.menu = e.menu.filter((x) => x !== p.recette);
  const cuisine = { id: c.nouvelId(), recette: p.recette, jour: c.jour, personne: c.personne ?? null };
  e.cuisines.push(cuisine);
  return { ok: true, cuisine: cuisine.id };
}

/** La croix d'un tampon l'enlève. Si c'était le dernier tampon de la recette et qu'il compte
    parmi les 6 derniers plats cuisinés (un « Cuisinée » à corriger), le plat revient au menu.
    La liste de courses ne bouge pas. */
export function enleverTampon(e, p) {
  const cu = e.cuisines.find((x) => x.id === p.cuisine);
  if (!cu) return INTROUVABLE;
  const plusRecent = e.cuisines.some((x) => x.recette === cu.recette && x.jour > cu.jour);
  const remettre = !plusRecent && derniers(e).includes(cu);
  e.cuisines = e.cuisines.filter((x) => x !== cu);
  if (remettre && !auMenu(e, cu.recette)) e.menu.push(cu.recette);
  return { ok: true, remis: remettre };
}
