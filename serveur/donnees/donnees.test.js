import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import { baseDeTest } from "./base-test.js";
import { migrer } from "./migrations.js";
import { appliquer, etatVide } from "../../regles/index.js";
import { etatOrigine, exporterDepart, verifierDepart } from "./depart.js";

let b, db;
const FOYERS = [
  { id: "wazemmes", depart: "origine", personnes: [{ identifiant: "alex", prenom: "Alex" }, { identifiant: "sam", prenom: "Sam" }] },
  { id: "fives", personnes: [{ identifiant: "lou", prenom: "Lou" }] },
];
const ctx = (personne = "alex", jour = "2026-11-22") => ({ jour, personne });
const geste = (nom, params = {}) => ({ id: randomUUID(), nom, params });

beforeAll(async () => {
  b = await baseDeTest();
  db = b.db;
  await db.accorderFoyers(FOYERS);
});
afterAll(async () => { await b?.detruire(); });

describe("donnees", () => {
  it("ne rejoue pas une migration déjà faite", async () => {
    expect(await migrer(db.pool)).toEqual([]);
  });

  it("sème le foyer d'origine une seule fois, en minuscules sauf les enseignes", async () => {
    const { etat, version } = await db.chargerFoyer("wazemmes");
    expect(version).toBe(0);
    expect(etat.recettes).toHaveLength(26);
    expect(etat.enseignes).toHaveLength(6);
    expect(etat.basiques).toEqual(["yaourts nature", "œufs bio", "pain au levain", "lait d'avoine"]);
    expect(etat.recettes.every((r) => r.nom === r.nom.toLocaleLowerCase("fr-FR"))).toBe(true);
    expect(etat.enseignes[0].nom).toBe("Maraîcher Wazemmes");
    expect((await db.accorderFoyers(FOYERS)).semes).toEqual([]);
    expect((await db.chargerFoyer("fives")).etat).toEqual(etatVide());
  });

  it("accorde les personnes avec le fichier des foyers", async () => {
    await db.accorderFoyers([FOYERS[0], { id: "fives", personnes: [{ identifiant: "lou", prenom: "Louise" }, { identifiant: "noa", prenom: "Noa" }] }]);
    expect(await db.personne("lou")).toEqual({ identifiant: "lou", prenom: "Louise", foyer: "fives" });
    expect((await db.personnesDuFoyer("fives")).map((p) => p.identifiant)).toEqual(["lou", "noa"]);
    await db.accorderFoyers(FOYERS);
    expect(await db.personne("noa")).toBeNull();
  });

  it("relit après chaque geste l'état que calculent les règles", async () => {
    const depart = await db.chargerFoyer("wazemmes");
    let attendu = depart.etat;
    const r1 = depart.etat.recettes[0].id, r2 = depart.etat.recettes[1].id;
    const e1 = depart.etat.enseignes[0].id, e2 = depart.etat.enseignes[1].id;
    const suite = [
      geste("ajouter-au-menu", { recette: r1 }),
      geste("ajouter-au-menu", { recette: r2 }),
      geste("ajouter-basiques"),
      geste("ajouter-article", { nom: "Kombucha", enseigne: e1 }),
      geste("ajouter-garde", { nom: "sel" }),
      geste("ajouter-garde", { nom: "kéfir", rayon: "frais" }),
      geste("marquer-cuisinee", { recette: r1 }),
      geste("ajouter-enseigne", { nom: "Lidl" }),
      geste("deplacer-enseigne", { enseigne: e2, sens: -1 }),
      geste("enregistrer-recette", { recette: "neuve", nom: "Dal", texte: "lentilles corail\nlait de coco" }),
      geste("enregistrer-recette", { recette: r2, nom: "Lasagnes", texte: "pâtes\nlentilles vertes\noignon" }),
      geste("ajouter-produit", { enseigne: e2, nom: "oignon" }),
      geste("ajouter-basique", { nom: "thé vert" }),
      geste("retirer-basique", { nom: "pain au levain" }),
    ];
    for (const g of suite) {
      const r = await db.appliquerGeste("wazemmes", g, ctx());
      expect(r.resultat.ok, g.nom).toBe(true);
      attendu = appliquer(attendu, g, ctx()).etat;
      expect((await db.chargerFoyer("wazemmes")).etat, g.nom).toEqual(attendu);
    }
    /* Les gestes qui désignent des articles, des plats cuisinés et des enseignes créés plus haut */
    const art = attendu.articles;
    const suite2 = [
      geste("prendre", { article: art[0].id }),
      geste("choisir-enseigne", { article: art[1].id, enseigne: e2 }),
      geste("retirer-pris"),
      geste("enlever-tampon", { cuisine: attendu.cuisines[0].id }),
      geste("renommer-enseigne", { enseigne: e1, nom: "Le Maraîcher" }),
      geste("retirer-produit", { enseigne: e2, nom: "oignon" }),
      geste("supprimer-enseigne", { enseigne: e1 }),
      geste("retirer-du-menu", { recette: r2 }),
      geste("supprimer-recette", { recette: r1 }),
      geste("retirer-garde", { nom: "sel" }),
    ];
    for (const g of suite2) {
      const r = await db.appliquerGeste("wazemmes", g, ctx("sam"));
      expect(r.resultat.ok, g.nom).toBe(true);
      attendu = appliquer(attendu, g, ctx("sam")).etat;
      expect((await db.chargerFoyer("wazemmes")).etat, g.nom).toEqual(attendu);
    }
    expect((await db.chargerFoyer("wazemmes")).version).toBe(suite.length + suite2.length);
  });

  it("garde un jour en chaîne AAAA-MM-JJ et la personne du plat cuisiné", async () => {
    const { etat } = await db.chargerFoyer("wazemmes");
    await db.appliquerGeste("wazemmes", geste("marquer-cuisinee", { recette: etat.recettes[0].id }), ctx("sam", "2026-01-31"));
    const { etat: apres } = await db.chargerFoyer("wazemmes");
    expect(apres.cuisines.at(-1)).toMatchObject({ jour: "2026-01-31", personne: "sam" });
  });

  it("ne rejoue pas un geste renvoyé avec le même identifiant", async () => {
    const g = geste("ajouter-article", { nom: "riz" });
    const a = await db.appliquerGeste("fives", g, ctx("lou"));
    const b2 = await db.appliquerGeste("fives", g, ctx("lou"));
    expect(b2).toEqual({ version: a.version, resultat: a.resultat, contexte: { jour: "2026-11-22", personne: "lou" }, rejoue: true });
    expect((await db.chargerFoyer("fives")).etat.articles).toHaveLength(1);
  });

  it("n'inscrit pas un geste refusé et rend la version courante", async () => {
    const { version } = await db.chargerFoyer("fives");
    const r = await db.appliquerGeste("fives", geste("prendre", { article: "rien" }), ctx("lou"));
    expect(r).toEqual({ version, resultat: { ok: false, erreur: "introuvable" } });
  });

  it("met en file deux gestes simultanés du même foyer", async () => {
    await db.appliquerGeste("fives", geste("ajouter-article", { nom: "pain" }), ctx("lou"));
    const { etat, version } = await db.chargerFoyer("fives");
    const pain = etat.articles.find((a) => a.nom === "pain").id;
    const rs = await Promise.all([
      db.appliquerGeste("fives", geste("prendre", { article: pain }), ctx("lou")),
      db.appliquerGeste("fives", geste("prendre", { article: pain }), ctx("noa")),
      db.appliquerGeste("fives", geste("ajouter-article", { nom: "café" }), ctx("lou")),
      db.appliquerGeste("fives", geste("ajouter-article", { nom: "Café" }), ctx("lou")),
    ]);
    expect(rs.map((r) => r.version).sort()).toEqual([version + 1, version + 2, version + 3, version + 4]);
    const apres = (await db.chargerFoyer("fives")).etat;
    expect(apres.articles.find((a) => a.id === pain).pris).toBe(true);
    expect(apres.articles.filter((a) => a.nom === "café")).toHaveLength(1);
  });

  it("rend les gestes depuis une version, ou null si l'écart ne se comble pas", async () => {
    const { version } = await db.chargerFoyer("fives");
    const depuis = await db.gestesDepuis("fives", version - 2);
    expect(depuis.map((g) => g.version)).toEqual([version - 1, version]);
    expect(depuis[0]).toMatchObject({ contexte: { jour: "2026-11-22" } });
    expect(await db.gestesDepuis("fives", version)).toEqual([]);
    expect(await db.gestesDepuis("fives", version + 1)).toBeNull();
    expect(await db.gestesDepuis("inconnu", 0)).toBeNull();
  });

  it("exporte une bibliothèque et la sème dans un foyer vide, sans menu, liste ni plats cuisinés", async () => {
    const source = (await db.chargerFoyer("wazemmes")).etat;
    const depart = verifierDepart(exporterDepart(source));
    expect(depart.recettes.map((r) => r.nom)).toEqual(source.recettes.map((r) => r.nom));
    expect(depart.recettes[0].id).toBe("recette-001");
    await db.accorderFoyers([...FOYERS, { id: "maison", depart: "origine", personnes: [{ identifiant: "max", prenom: "Max" }] }], { depart });
    const semee = (await db.chargerFoyer("maison")).etat;
    expect(semee).toEqual(etatOrigine("maison", depart));
    expect(semee.recettes).toHaveLength(source.recettes.length);
    expect(semee.garde).toEqual(source.garde);
    expect(semee.enseignes.map((x) => [x.nom, x.produits])).toEqual(source.enseignes.map((x) => [x.nom, x.produits]));
    expect([semee.menu, semee.articles, semee.cuisines]).toEqual([[], [], []]);
  });

  it("cloisonne les foyers : une recette d'un autre foyer ne se prend, ne s'écrase ni ne se supprime", async () => {
    const victime = await db.chargerFoyer("wazemmes");
    const cible = victime.etat.recettes[0];
    /* Lou (fives) vise une recette de wazemmes par son identifiant, devinable pour les recettes de départ */
    const r = await db.appliquerGeste("fives", geste("enregistrer-recette", { recette: cible.id, nom: "volée", texte: "x" }), ctx("lou"));
    expect(r.resultat).toEqual({ ok: false, erreur: "invalide" });
    const apres = await db.chargerFoyer("wazemmes");
    expect(apres).toEqual(victime);
    expect((await db.chargerFoyer("fives")).etat.recettes.map((x) => x.id)).not.toContain(cible.id);
    /* Les clés composées : même par la base, une ligne de menu ne désigne pas la recette d'un autre foyer */
    await expect(db.pool.query("INSERT INTO menu (foyer, recette, rang) VALUES ('fives', $1, 0)", [cible.id])).rejects.toThrow(/menu_recette_fkey/);
  });

  it("refuse une bibliothèque de départ mal formée", () => {
    expect(() => verifierDepart({ recettes: [], enseignes: [{ id: "e", nom: "Lidl", teinte: 9 }], basiques: [] })).toThrow(/teinte/);
    expect(() => verifierDepart({ recettes: [], enseignes: [], basiques: [], garde: [{ nom: "riz", rayon: "cave" }] })).toThrow(/rayon/);
  });

  it("répond à la sonde de disponibilité", async () => {
    expect(await db.estPrete()).toBe(true);
  });
});
