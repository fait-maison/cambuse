/* Les données de départ du foyer d'origine (specs/donnees.md) : 26 recettes, 6 enseignes,
   4 basiques, en minuscules (sauf les enseignes). Semées une fois, dans un foyer vide. */
import { readFileSync } from "node:fs";
import { etatVide } from "../../regles/index.js";
import { ecrireDifference } from "./difference.js";

const ORIGINE = JSON.parse(readFileSync(new URL("./depart/origine.json", import.meta.url), "utf8"));

/** L'état de départ d'un foyer : les identifiants sont préfixés par le foyer (ils sont uniques dans la base). */
export function etatOrigine(foyer) {
  const id = (x) => `${foyer}:${x}`;
  return {
    ...etatVide(),
    recettes: ORIGINE.recettes.map((r) => ({ ...r, id: id(r.id), ingredients: [...r.ingredients] })),
    enseignes: ORIGINE.enseignes.map((x) => ({ ...x, id: id(x.id), produits: [...x.produits] })),
    basiques: [...ORIGINE.basiques],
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

export async function semer(client, foyer) {
  await ecrireDifference(client, foyer, etatVide(), etatOrigine(foyer));
}
