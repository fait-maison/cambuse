/* ==========================================================================
   Les règles du menu et de la liste, partagées par le client et le serveur
   (ADR 0003). Un geste { id, nom, params } s'applique à un état avec un
   contexte { jour, personne } : appliquer() est pure et déterministe, les
   identifiants des lignes créées dérivent de l'identifiant du geste.
   ========================================================================== */
import * as menu from "./menu.js";
import * as liste from "./liste.js";
import * as recettes from "./recettes.js";
import * as foyer from "./foyer.js";

export * from "./etat.js";

/* Les paramètres de chaque geste : "id" (une ligne désignée), "texte" (une saisie),
   "sens" (−1 ou +1), "rayon" (« sec » ou « frais ») ; un « ? » les rend facultatifs. */
export const GESTES = {
  "ajouter-au-menu": { params: { recette: "id" }, regle: menu.ajouterAuMenu },
  "retirer-du-menu": { params: { recette: "id" }, regle: menu.retirerDuMenu },
  "marquer-cuisinee": { params: { recette: "id" }, regle: menu.marquerCuisinee },
  "enlever-tampon": { params: { cuisine: "id" }, regle: menu.enleverTampon },
  "ajouter-basiques": { params: {}, regle: liste.ajouterBasiques },
  "ajouter-article": { params: { nom: "texte", enseigne: "id?" }, regle: liste.ajouterArticle },
  prendre: { params: { article: "id" }, regle: liste.prendre },
  reprendre: { params: { article: "id" }, regle: liste.reprendre },
  "retirer-pris": { params: {}, regle: liste.retirerPris },
  "choisir-enseigne": { params: { article: "id", enseigne: "id" }, regle: liste.choisirEnseigne },
  "enregistrer-recette": { params: { recette: "id", nom: "texte", texte: "texte" }, regle: recettes.enregistrerRecette },
  "supprimer-recette": { params: { recette: "id" }, regle: recettes.supprimerRecette },
  "ajouter-basique": { params: { nom: "texte" }, regle: foyer.ajouterBasique },
  "retirer-basique": { params: { nom: "texte" }, regle: foyer.retirerBasique },
  "ajouter-garde": { params: { nom: "texte", rayon: "rayon?" }, regle: foyer.ajouterGarde },
  "retirer-garde": { params: { nom: "texte" }, regle: foyer.retirerGarde },
  "ajouter-enseigne": { params: { nom: "texte" }, regle: foyer.ajouterEnseigne },
  "renommer-enseigne": { params: { enseigne: "id", nom: "texte" }, regle: foyer.renommerEnseigne },
  "deplacer-enseigne": { params: { enseigne: "id", sens: "sens" }, regle: foyer.deplacerEnseigne },
  "placer-enseigne": { params: { enseigne: "id", apres: "id?" }, regle: foyer.placerEnseigne },
  "supprimer-enseigne": { params: { enseigne: "id" }, regle: foyer.supprimerEnseigne },
  "ajouter-produit": { params: { enseigne: "id", nom: "texte" }, regle: foyer.ajouterProduit },
  "retirer-produit": { params: { enseigne: "id", nom: "texte" }, regle: foyer.retirerProduit },
};

export const LONGUEUR_ID = 120;
export const LONGUEUR_TEXTE = 4000;

/* Des plafonds larges pour un foyer, qui empêchent un seul membre d'engorger le serveur partagé
   (audit de sécurité). Un geste qui ferait grossir une liste au-delà est refusé (« invalide ») ;
   une liste déjà au-delà peut toujours rétrécir. */
export const PLAFONDS = { recettes: 2000, ingredients: 100, articles: 1000, enseignes: 50, produits: 500, basiques: 500, garde: 500, cuisines: 50000 };
const tailles = (e) => ({
  recettes: e.recettes.length,
  ingredients: Math.max(0, ...e.recettes.map((r) => r.ingredients.length)),
  articles: e.articles.length,
  enseignes: e.enseignes.length,
  produits: Math.max(0, ...e.enseignes.map((x) => x.produits.length)),
  basiques: e.basiques.length,
  garde: e.garde.length,
  cuisines: e.cuisines.length,
});
/** Le plafond dépassé par le passage de « avant » à « apres », ou null. */
export function plafondDepasse(avant, apres) {
  const a = tailles(avant), b = tailles(apres);
  return Object.keys(PLAFONDS).find((k) => b[k] > PLAFONDS[k] && b[k] > a[k]) ?? null;
}

/** Le schéma JSON des paramètres d'un geste (validé par le serveur, specs/api.md). */
export function schemaParams(nom) {
  const properties = {}, required = [];
  for (const [cle, typeBrut] of Object.entries(GESTES[nom].params)) {
    const type = typeBrut.replace("?", "");
    if (!typeBrut.endsWith("?")) required.push(cle);
    properties[cle] = type === "sens" ? { type: "integer", enum: [-1, 1] }
      : type === "rayon" ? { type: "string", enum: ["sec", "frais"] }
      : type === "id" ? { type: "string", minLength: 1, maxLength: LONGUEUR_ID }
      : { type: "string", maxLength: LONGUEUR_TEXTE };
  }
  return { type: "object", properties, required, additionalProperties: false };
}

/** Vérifie les paramètres sans dépendre d'un validateur (côté client, et pour appliquer()). */
export function paramsValides(nom, params) {
  const g = GESTES[nom];
  if (!g || typeof params !== "object" || params === null) return false;
  for (const cle of Object.keys(params)) if (!(cle in g.params)) return false;
  for (const [cle, typeBrut] of Object.entries(g.params)) {
    const v = params[cle];
    if (v === undefined || v === null) { if (typeBrut.endsWith("?")) continue; return false; }
    const type = typeBrut.replace("?", "");
    if (type === "sens" ? v !== -1 && v !== 1 : typeof v !== "string") return false;
    if (type === "rayon" && v !== "sec" && v !== "frais") return false;
    if (type === "id" && (!v || v.length > LONGUEUR_ID)) return false;
    if (type === "texte" && v.length > LONGUEUR_TEXTE) return false;
  }
  return true;
}

/**
 * Applique un geste. Ne modifie pas `etat` : rend un nouvel état (ou le même, inchangé, si le geste échoue).
 * @param {object} etat
 * @param {{ id: string, nom: string, params: object }} geste
 * @param {{ jour: string, personne?: string }} contexte
 * @returns {{ etat: object, resultat: { ok: boolean, erreur?: string } }}
 */
export function appliquer(etat, geste, contexte) {
  const g = GESTES[geste.nom];
  if (!g) return { etat, resultat: { ok: false, erreur: "geste-inconnu" } };
  const params = geste.params ?? {};
  if (!geste.id || !paramsValides(geste.nom, params)) return { etat, resultat: { ok: false, erreur: "invalide" } };
  const e = structuredClone(etat);
  let n = 0;
  const c = { jour: contexte.jour, personne: contexte.personne ?? null, nouvelId: () => `${geste.id}:${n++}` };
  const resultat = g.regle(e, params, c);
  if (!resultat.ok) return { etat, resultat };
  if (plafondDepasse(etat, e)) return { etat, resultat: { ok: false, erreur: "invalide" } };
  return { etat: e, resultat };
}
