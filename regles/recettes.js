/* ==========================================================================
   Les recettes : un nom et ses ingrédients, en minuscules à l'enregistrement.
   ========================================================================== */
import { minuscules, decouperIngredients } from "../design-system/js/formats.js";
import { recette, auMenu } from "./etat.js";
import { INTROUVABLE, INVALIDE, ajouterIngredients, retirerIngredients } from "./liste.js";

/** Enregistre une saisie. Recette inconnue : elle est créée avec cet identifiant (y compris une
    recette supprimée entre-temps sur un autre appareil). Au menu : ses ingrédients sont retirés puis rajoutés. */
export function enregistrerRecette(e, p, c) {
  const nom = minuscules(p.nom);
  if (!nom) return INVALIDE;
  const propre = { nom, ingredients: decouperIngredients(p.texte ?? "") };
  const r = recette(e, p.recette);
  if (!r) {
    e.recettes.push({ id: p.recette, ...propre });
    return { ok: true, recette: p.recette, cree: true };
  }
  const menu = auMenu(e, r.id);
  if (menu) retirerIngredients(e, r.id);
  Object.assign(r, propre);
  if (menu) ajouterIngredients(e, c, r.id);
  return { ok: true, recette: r.id, cree: false };
}

/** Supprime la recette et ses plats cuisinés ; au menu, ses ingrédients à prendre partent. */
export function supprimerRecette(e, p) {
  if (!recette(e, p.recette)) return INTROUVABLE;
  if (auMenu(e, p.recette)) {
    e.menu = e.menu.filter((x) => x !== p.recette);
    retirerIngredients(e, p.recette);
  }
  e.recettes = e.recettes.filter((r) => r.id !== p.recette);
  e.cuisines = e.cuisines.filter((x) => x.recette !== p.recette);
  return { ok: true };
}
