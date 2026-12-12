/* ==========================================================================
   Les données de départ d'un foyer (specs/donnees.md), semées une fois, dans
   un foyer vide marqué « depart: origine ». Par défaut, les 26 recettes du
   foyer d'origine (depart/origine.json, dans le dépôt). En production, une
   bibliothèque exportée d'une base locale (npm run exporter-depart), hors du
   dépôt : son chemin est donné par CAMBUSE_DEPART.

   Le format : { recettes: [{ id, nom, ingredients }], enseignes: [{ id, nom,
   teinte, produits }], basiques: [nom], garde: [{ nom, rayon }] }. Ni menu,
   ni liste, ni plats cuisinés : une bibliothèque, pas un foyer en cours.
   ========================================================================== */
import { readFileSync } from "node:fs";
import { etatVide } from "../../regles/index.js";
import { ecrireDifference } from "./difference.js";

export const ORIGINE = JSON.parse(readFileSync(new URL("./depart/origine.json", import.meta.url), "utf8"));

const texte = (v) => typeof v === "string" && v.trim().length > 0;

/** Vérifie la forme d'une bibliothèque de départ ; lève une erreur qui dit ce qui ne va pas. */
export function verifierDepart(d, source = "départ") {
  const refuser = (m) => { throw new Error(`${source} : ${m}`); };
  if (!d || typeof d !== "object") refuser("un objet JSON est attendu.");
  for (const cle of ["recettes", "enseignes", "basiques"]) if (!Array.isArray(d[cle])) refuser(`la liste « ${cle} » manque.`);
  d.recettes.forEach((r, i) => { if (!texte(r?.id) || !texte(r?.nom) || !Array.isArray(r.ingredients)) refuser(`recette n° ${i + 1} mal formée (id, nom, ingredients).`); });
  d.enseignes.forEach((x, i) => { if (!texte(x?.id) || !texte(x?.nom) || !(x.teinte >= 1 && x.teinte <= 6)) refuser(`enseigne n° ${i + 1} mal formée (id, nom, teinte de 1 à 6).`); });
  if (!d.basiques.every(texte)) refuser("un produit basique est vide.");
  (d.garde ?? []).forEach((g, i) => { if (!texte(g?.nom) || !["sec", "frais"].includes(g.rayon)) refuser(`garde-manger n° ${i + 1} mal formé (nom, rayon sec ou frais).`); });
  return d;
}

export function lireDepart(chemin) {
  let brut;
  try { brut = readFileSync(chemin, "utf8"); } catch (e) { throw new Error(`${chemin} : fichier illisible (${e.code ?? e.message}).`); }
  let d;
  try { d = JSON.parse(brut); } catch (e) { throw new Error(`${chemin} : JSON invalide (${e.message}).`); }
  return verifierDepart(d, chemin);
}

/** L'état de départ d'un foyer : les identifiants sont préfixés par le foyer (ils sont uniques dans la base). */
export function etatOrigine(foyer, donnees = ORIGINE) {
  const id = (x) => `${foyer}:${x}`;
  return {
    ...etatVide(),
    recettes: donnees.recettes.map((r) => ({ id: id(r.id), nom: r.nom, ingredients: [...r.ingredients] })),
    enseignes: donnees.enseignes.map((x) => ({ id: id(x.id), nom: x.nom, teinte: x.teinte, produits: [...(x.produits ?? [])] })),
    basiques: [...donnees.basiques],
    garde: (donnees.garde ?? []).map((g) => ({ nom: g.nom, rayon: g.rayon })),
  };
}

/** La bibliothèque d'un foyer, à semer ailleurs : recettes, enseignes et ce qu'on y achète, basiques,
    garde-manger. Les identifiants sont refaits ; le menu, la liste et les plats cuisinés restent. */
export function exporterDepart(etat) {
  const n = (i, largeur) => String(i + 1).padStart(largeur, "0");
  return {
    recettes: etat.recettes.map((r, i) => ({ id: `recette-${n(i, 3)}`, nom: r.nom, ingredients: [...r.ingredients] })),
    enseignes: etat.enseignes.map((x, i) => ({ id: `enseigne-${n(i, 2)}`, nom: x.nom, teinte: x.teinte, produits: [...x.produits] })),
    basiques: [...etat.basiques],
    garde: etat.garde.map((g) => ({ nom: g.nom, rayon: g.rayon })),
  };
}

/** Un foyer est vide s'il n'a ni recette, ni enseigne, ni basique. */
export async function estVide(client, foyer) {
  const { rows } = await client.query(
    "SELECT (SELECT count(*) FROM recette WHERE foyer = $1) + (SELECT count(*) FROM enseigne WHERE foyer = $1) + (SELECT count(*) FROM basique WHERE foyer = $1) AS n",
    [foyer],
  );
  return Number(rows[0].n) === 0;
}

export async function semer(client, foyer, donnees = ORIGINE) {
  await ecrireDifference(client, foyer, etatVide(), etatOrigine(foyer, donnees));
}
