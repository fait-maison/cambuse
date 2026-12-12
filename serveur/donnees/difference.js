/* ==========================================================================
   Entre les tables et l'état en mémoire que lisent les règles (specs/donnees.md).
   chargerEtat lit un foyer ; ecrireDifference compare deux états table par
   table et n'écrit que les lignes ajoutées, modifiées ou retirées.
   ========================================================================== */
import { normaliserIngredient } from "../../design-system/js/pastille.js";

const json = (v) => JSON.stringify(v);

/* Dans l'ordre des insertions (les parents d'abord) ; les suppressions vont à rebours. */
const TABLES = [
  { nom: "recette", cle: ["id"], misAJour: "modifie_le = now()",
    lignes: (f, e) => e.recettes.map((r, rang) => ({ id: r.id, foyer: f, nom: r.nom, ingredients: json(r.ingredients), rang })) },
  { nom: "enseigne", cle: ["id"],
    lignes: (f, e) => e.enseignes.map((x, rang) => ({ id: x.id, foyer: f, nom: x.nom, teinte: x.teinte, rang })) },
  { nom: "produit", cle: ["foyer", "cle"],
    lignes: (f, e) => e.enseignes.flatMap((x) => x.produits.map((nom, rang) => ({ foyer: f, cle: normaliserIngredient(nom), nom, enseigne: x.id, rang }))) },
  { nom: "menu", cle: ["foyer", "recette"],
    lignes: (f, e) => e.menu.map((recette, rang) => ({ foyer: f, recette, rang })) },
  { nom: "cuisine", cle: ["id"],
    lignes: (f, e) => e.cuisines.map((c, rang) => ({ id: c.id, foyer: f, recette: c.recette, jour: c.jour, personne: c.personne ?? null, rang })) },
  { nom: "article", cle: ["id"],
    lignes: (f, e) => e.articles.map((a, rang) => ({ id: a.id, foyer: f, nom: a.nom, cle: normaliserIngredient(a.nom), pris: a.pris, enseigne: a.enseigne ?? null, rang })) },
  { nom: "origine", cle: ["article", "rang"],
    lignes: (f, e) => e.articles.flatMap((a) => a.origines.map((o, rang) => ({ article: a.id, rang, type: o.type, recette: o.recette ?? null }))) },
  { nom: "basique", cle: ["foyer", "cle"],
    lignes: (f, e) => e.basiques.map((nom, rang) => ({ foyer: f, cle: normaliserIngredient(nom), nom, rang })) },
  { nom: "garde", cle: ["foyer", "cle"],
    lignes: (f, e) => e.garde.map((g, rang) => ({ foyer: f, cle: normaliserIngredient(g.nom), nom: g.nom, rayon: g.rayon, rang })) },
];

const indexer = (table, lignes) => new Map(lignes.map((l) => [json(table.cle.map((k) => l[k])), l]));

/** Une écriture qui toucherait une ligne d'un autre foyer : le geste est refusé, rien n'est écrit. */
export class ConflitFoyer extends Error {}

/* Le foyer d'une ligne : sa colonne « foyer », ou celui de son article (table origine). */
const auFoyer = (t, p) => (t.nom === "origine" ? `article IN (SELECT id FROM article WHERE foyer = ${p})` : `foyer = ${p}`);

/**
 * Écrit, sur la connexion de la transaction, ce qui change entre deux états d'un foyer.
 * Cloisonnement (audit de sécurité) : les identifiants sont globaux et certains viennent du client
 * (une recette nouvelle) ; une écriture ne change donc jamais le foyer d'une ligne, et échoue si la
 * ligne appartient à un autre foyer. Les suppressions sont bornées au foyer.
 */
export async function ecrireDifference(client, foyer, avant, apres) {
  const plans = TABLES.map((t) => ({ t, avant: indexer(t, t.lignes(foyer, avant)), apres: indexer(t, t.lignes(foyer, apres)) }));
  for (const { t, avant: a, apres: b } of [...plans].reverse()) {
    for (const [k, ligne] of a) {
      if (b.has(k)) continue;
      const conditions = t.cle.map((c, i) => `${c} = $${i + 1}`).join(" AND ");
      await client.query(`DELETE FROM ${t.nom} WHERE ${conditions} AND ${auFoyer(t, `$${t.cle.length + 1}`)}`, [...t.cle.map((c) => ligne[c]), foyer]);
    }
  }
  for (const { t, avant: a, apres: b } of plans) {
    for (const [k, ligne] of b) {
      const ancienne = a.get(k);
      if (ancienne && json(ancienne) === json(ligne)) continue;
      const colonnes = Object.keys(ligne);
      const maj = colonnes.filter((c) => !t.cle.includes(c) && c !== "foyer").map((c) => `${c} = EXCLUDED.${c}`);
      if (t.misAJour) maj.push(t.misAJour);
      const valeurs = colonnes.map((c) => ligne[c]);
      const garde = t.nom === "origine" ? auFoyer(t, `$${valeurs.length + 1}`).replace(/^article/, "origine.article") : `${t.nom}.foyer = EXCLUDED.foyer`;
      const r = await client.query(
        `INSERT INTO ${t.nom} (${colonnes.join(", ")}) VALUES (${colonnes.map((_, i) => `$${i + 1}`).join(", ")})`
          + ` ON CONFLICT (${t.cle.join(", ")}) DO UPDATE SET ${maj.join(", ")} WHERE ${garde}`,
        t.nom === "origine" ? [...valeurs, foyer] : valeurs,
      );
      if (r.rowCount !== 1) throw new ConflitFoyer(`${t.nom} ${k} : ligne d'un autre foyer`);
    }
  }
}

/** L'état d'un foyer, tel que le lisent les règles (specs/regles.md). Les lectures se suivent
    sur la même connexion (une connexion ne mène qu'une requête à la fois). */
export async function chargerEtat(client, foyer) {
  const q = async (sql) => (await client.query(sql, [foyer])).rows;
  const recettes = await q("SELECT id, nom, ingredients FROM recette WHERE foyer = $1 ORDER BY rang");
  const cuisines = await q("SELECT id, recette, jour, personne FROM cuisine WHERE foyer = $1 ORDER BY rang");
  const menu = await q("SELECT recette FROM menu WHERE foyer = $1 ORDER BY rang");
  const enseignes = await q("SELECT id, nom, teinte FROM enseigne WHERE foyer = $1 ORDER BY rang");
  const produits = await q("SELECT enseigne, nom FROM produit WHERE foyer = $1 ORDER BY enseigne, rang");
  const articles = await q("SELECT id, nom, pris, enseigne FROM article WHERE foyer = $1 ORDER BY rang");
  const origines = await q("SELECT o.article, o.type, o.recette FROM origine o JOIN article a ON a.id = o.article WHERE a.foyer = $1 ORDER BY o.article, o.rang");
  const basiques = await q("SELECT nom FROM basique WHERE foyer = $1 ORDER BY rang");
  const garde = await q("SELECT nom, rayon FROM garde WHERE foyer = $1 ORDER BY rang");
  const parArticle = new Map();
  for (const o of origines) {
    if (!parArticle.has(o.article)) parArticle.set(o.article, []);
    parArticle.get(o.article).push(o.type === "recette" ? { type: "recette", recette: o.recette } : { type: o.type });
  }
  return {
    recettes: recettes.map((r) => ({ id: r.id, nom: r.nom, ingredients: r.ingredients })),
    cuisines: cuisines.map((c) => ({ id: c.id, recette: c.recette, jour: c.jour, personne: c.personne })),
    menu: menu.map((m) => m.recette),
    enseignes: enseignes.map((x) => ({ id: x.id, nom: x.nom, teinte: x.teinte, produits: produits.filter((p) => p.enseigne === x.id).map((p) => p.nom) })),
    basiques: basiques.map((b) => b.nom),
    garde: garde.map((g) => ({ nom: g.nom, rayon: g.rayon })),
    articles: articles.map((a) => ({ id: a.id, nom: a.nom, pris: a.pris, enseigne: a.enseigne, origines: parArticle.get(a.id) ?? [] })),
  };
}
