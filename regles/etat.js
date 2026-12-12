/* ==========================================================================
   L'état d'un foyer et ses lectures (specs/regles.md, DESIGN.md « Le menu et
   la liste »). Fonctions pures : ni horloge, ni hasard, ni réseau.

   {
     recettes:  [{ id, nom, ingredients: [nom…] }],
     cuisines:  [{ id, recette, jour: "AAAA-MM-JJ", personne }],   dans l'ordre où ils ont été marqués
     menu:      [idRecette…],                                      dans l'ordre d'ajout
     enseignes: [{ id, nom, teinte: 1…6, produits: [nom…] }],      dans l'ordre de parcours
     basiques:  [nom…],
     garde:     [{ nom, rayon: "sec" | "frais" }],
     articles:  [{ id, nom, pris, enseigne: id | null, origines: [origine…] }],
   }
   Une origine : { type: "recette", recette } | { type: "basique" } | { type: "main" }.
   ========================================================================== */
import { normaliserIngredient } from "../design-system/js/pastille.js";

export const etatVide = () => ({ recettes: [], cuisines: [], menu: [], enseignes: [], basiques: [], garde: [], articles: [] });

/* Deux noms désignent le même article quand ils se normalisent pareil :
   « carotte » et « carottes », « Oignon » et « oignon ». */
export const meme = (a, b) => normaliserIngredient(a) === normaliserIngredient(b);

export const recette = (e, id) => e.recettes.find((r) => r.id === id);
export const auMenu = (e, id) => e.menu.includes(id);
export const enseigne = (e, id) => e.enseignes.find((x) => x.id === id);
export const article = (e, id) => e.articles.find((a) => a.id === id);
/** L'enseigne où l'on achète ce produit, ou null (« À répartir »). */
export const enseigneDe = (e, nom) => e.enseignes.find((x) => x.produits.some((p) => meme(p, nom)))?.id ?? null;
/** L'article de ce nom encore à prendre, s'il y en a un. */
export const aPrendre = (e, nom) => e.articles.find((a) => !a.pris && meme(a.nom, nom));
export const dansGarde = (e, nom) => e.garde.some((g) => meme(g.nom, nom));
export const RAYONS = ["sec", "frais"];
/** Les produits d'un rayon du garde-manger, dans l'ordre d'ajout. */
export const gardeDu = (e, rayon) => e.garde.filter((g) => g.rayon === rayon);

/** Les plats cuisinés, les plus récents d'abord ; le même jour, le dernier marqué d'abord. */
export const journal = (e) => [...e.cuisines].reverse().sort((a, b) => (a.jour < b.jour ? 1 : a.jour > b.jour ? -1 : 0));
export const derniers = (e, n = 6) => journal(e).slice(0, n);
/** Les jours où la recette a été cuisinée, les plus récents d'abord. */
export const tampons = (e, id) => journal(e).filter((c) => c.recette === id).map((c) => c.jour);
export const derniereFois = (e, id) => tampons(e, id)[0] ?? null;
export const parmiDerniers = (e, id) => derniers(e).some((c) => c.recette === id);
/** Le plat cuisiné que désigne un tampon (la recette et son jour). */
export const cuisineDu = (e, idRecette, jour) => journal(e).find((c) => c.recette === idRecette && c.jour === jour);

/** Une recette telle que les composants la lisent. */
export const pourAffichage = (e, r) => ({ ...r, derniere: derniereFois(e, r.id), auMenu: auMenu(e, r.id), tampons: tampons(e, r.id) });

/** Le statut d'une recette pour son action du menu : au menu, parmi les derniers cuisinés, ou hors. */
export const statut = (e, id) => (auMenu(e, id) ? "menu" : parmiDerniers(e, id) ? "cuite" : "hors");

/** Les ingrédients des plats au menu laissés de côté grâce au garde-manger. */
export function laissesDeCote(e) {
  const l = [];
  for (const id of e.menu) for (const i of recette(e, id)?.ingredients ?? []) if (dansGarde(e, i) && !l.some((x) => meme(x, i))) l.push(i);
  return l;
}

/** Le nombre de plats d'où vient un article (ses origines « recette ») : un basique ou un ajout à la main
    ne compte pas en plus. La liste affiche « (x2) » à partir de 2. */
export const nombrePlats = (a) => a.origines.filter((o) => o.type === "recette").length;

export const basiquesTousAPrendre = (e) => e.basiques.every((b) => aPrendre(e, b));
export const estBasique = (e, a) => e.basiques.some((b) => meme(b, a.nom));

/** Recherche dans les noms et les ingrédients ; tri A–Z ou par dernière fois cuisinée (jamais cuisinées d'abord). */
export function bibliotheque(e, { recherche = "", tri = "az" } = {}) {
  const q = normaliserIngredient(recherche);
  const l = e.recettes.map((r) => {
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

/** Les groupes de la liste de courses : une enseigne et ses articles, puis « À répartir ».
    toutes : aussi les enseignes sans article (ordinateur : on y glisse les articles). */
export function groupes(e, { toutes = false } = {}) {
  const l = e.enseignes.map((x) => ({ cle: x.id, nom: x.nom, teinte: x.teinte, articles: e.articles.filter((a) => a.enseigne === x.id) }));
  l.push({ cle: "repartir", nom: "À répartir", repartir: true, articles: e.articles.filter((a) => !a.enseigne || !enseigne(e, a.enseigne)) });
  return l.filter((g) => g.articles.length || (toutes && !g.repartir));
}
