/* ==========================================================================
   Le calcul de la pastille, à partir des seuls ingrédients (DESIGN.md,
   Components > Fiche > Pastille). Fonction pure, déterministe : la même
   pastille sur tous les appareils. Ni le nom ni l'identifiant n'y entrent.

   1. Les ingrédients sont normalisés : minuscules, sans accents, espaces
      réduits, pluriel simple retiré, doublons fusionnés, triés.
   2. L'ensemble est haché (FNV-1a 32 bits), et le hachage amorce un tirage
      (mulberry32) : l'encre du grand rond, celle du petit (30 paires),
      la position du grand rond, la place et la taille du petit, le grain.

   Un seul ingrédient d'écart suffit à un tirage indépendant. Deux recettes
   aux ingrédients identiques, et toutes les recettes sans ingrédient,
   partagent la même pastille : c'est accepté.
   ========================================================================== */

/** Les six encres des pastilles, par nom de jeton (--couleur-pastille-…). */
export const ENCRES_PASTILLE = ["orange", "jaune", "rose", "rouge", "bleu", "vert"];
export const ENCRES_CHAUDES = ["orange", "jaune", "rose", "rouge"];

/** « Champignons de Paris » → « champignon de pari » ; « Pois chiches » → « poi chiche ». */
export function normaliserIngredient(nom) {
  return String(nom)
    .toLocaleLowerCase("fr-FR")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/œ/g, "oe").replace(/æ/g, "ae")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .map((mot) => (mot.length > 3 && /[sx]$/.test(mot) ? mot.slice(0, -1) : mot))
    .join(" ");
}

/** La graine : l'ensemble des ingrédients normalisés, sans doublons, triés. */
export function grainePastille(ingredients = []) {
  return [...new Set(ingredients.map(normaliserIngredient).filter(Boolean))].sort().join("|");
}

export function hacher(texte) {
  let h = 2166136261;
  for (const c of texte) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function tirage(graine) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Le tirage d'une pastille, en coordonnées d'une boîte de 100 × 100. */
export function tiragePastille(ingredients = []) {
  const g = tirage(hacher(grainePastille(ingredients)));
  const grand = Math.floor(g() * 6);
  const petit = (grand + 1 + Math.floor(g() * 5)) % 6;
  return {
    encreGrand: ENCRES_PASTILLE[grand],
    encrePetit: ENCRES_PASTILLE[petit],
    grand: { cx: 44 + g() * 12, cy: 44 + g() * 12, r: 33 },
    petit: { cx: 32 + g() * 36, cy: 32 + g() * 36, r: 15 + g() * 9 },
    grain: 1 + Math.floor(g() * 997),
  };
}

/** Les trois encres du halo d'une fiche ouverte : celles de sa pastille, plus une encre chaude. */
export function encresHalo(ingredients = []) {
  const { encreGrand, encrePetit, grain } = tiragePastille(ingredients);
  const chaudes = ENCRES_CHAUDES.filter((e) => e !== encreGrand && e !== encrePetit);
  return [encreGrand, encrePetit, chaudes[grain % chaudes.length]];
}

/** Trois encres chaudes d'un écran, choisies par une graine (le nom de l'écran). */
export function encresEcran(nomEcran) {
  const g = tirage(hacher(String(nomEcran)));
  const chaudes = [...ENCRES_CHAUDES];
  chaudes.splice(Math.floor(g() * 4), 1);
  return chaudes;
}
