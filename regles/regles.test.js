import { describe, it, expect } from "vitest";
import { appliquer, etatVide, GESTES, schemaParams, journal, derniers, tampons, statut, bibliotheque, laissesDeCote, groupes, cuisineDu, nombrePlats, gardeDu, PLAFONDS } from "./index.js";

const JOUR = "2026-11-22";
let compteur = 0;
/** Applique une suite de gestes et rend l'état final ; chaque geste doit réussir sauf mention contraire. */
function faire(e, nom, params = {}, { jour = JOUR, personne = "alex", attendu = true } = {}) {
  const geste = { id: `g${++compteur}`, nom, params };
  const r = appliquer(e, geste, { jour, personne });
  if (attendu) expect(r.resultat, `${nom} ${JSON.stringify(params)}`).toMatchObject({ ok: true });
  return r;
}
const etat = (...etapes) => etapes.reduce((e, [nom, params, opts]) => faire(e, nom, params, opts).etat, base());

function base() {
  const e = etatVide();
  e.recettes = [
    { id: "chili", nom: "chili sin carne", ingredients: ["haricots rouges", "oignon", "carottes", "épices"] },
    { id: "soupe", nom: "soupe", ingredients: ["carotte", "oignon", "pommes de terre"] },
    { id: "gratin", nom: "gratin", ingredients: ["pommes de terre", "crème"] },
  ];
  e.enseignes = [
    { id: "bio", nom: "Biocoop", teinte: 1, produits: ["oignons"] },
    { id: "marche", nom: "Marché", teinte: 2, produits: [] },
  ];
  e.basiques = ["yaourts nature", "pain au levain"];
  return e;
}
const noms = (e) => e.articles.map((a) => a.nom);
const art = (e, nom) => e.articles.find((a) => a.nom === nom);

describe("le menu", () => {
  it("ajoute un plat et ses ingrédients, une seule fois chacun", () => {
    const e = etat(["ajouter-au-menu", { recette: "chili" }], ["ajouter-au-menu", { recette: "soupe" }]);
    expect(e.menu).toEqual(["chili", "soupe"]);
    /* « carottes » et « carotte », « oignon » d'un plat et de l'autre : une seule ligne */
    expect(noms(e)).toEqual(["haricots rouges", "oignon", "carottes", "épices", "pommes de terre"]);
    expect(art(e, "carottes").origines).toEqual([{ type: "recette", recette: "chili" }, { type: "recette", recette: "soupe" }]);
  });

  it("range un article dans l'enseigne où on l'achète", () => {
    const e = etat(["ajouter-au-menu", { recette: "chili" }]);
    expect(art(e, "oignon").enseigne).toBe("bio");
    expect(art(e, "carottes").enseigne).toBeNull();
  });

  it("ne refait rien pour un plat déjà au menu", () => {
    const e1 = etat(["ajouter-au-menu", { recette: "chili" }]);
    const e2 = faire(e1, "ajouter-au-menu", { recette: "chili" }).etat;
    expect(e2).toEqual(e1);
  });

  it("laisse de côté les ingrédients du garde-manger", () => {
    const e = etat(["ajouter-garde", { nom: "Épices" }], ["ajouter-au-menu", { recette: "chili" }]);
    expect(noms(e)).not.toContain("épices");
    expect(laissesDeCote(e)).toEqual(["épices"]);
  });

  it("n'ajoute pas un ingrédient déjà à prendre (basique, à la main)", () => {
    const e = etat(["ajouter-article", { nom: "Oignons" }], ["ajouter-au-menu", { recette: "chili" }]);
    expect(e.articles.filter((a) => a.nom.startsWith("oignon"))).toHaveLength(1);
    expect(art(e, "oignons").origines).toEqual([{ type: "main" }, { type: "recette", recette: "chili" }]);
  });

  it("retirer un plat garde les articles pris, ceux d'un autre plat, d'un basique ou ajoutés à la main", () => {
    let e = etat(
      ["ajouter-article", { nom: "épices" }],
      ["ajouter-au-menu", { recette: "chili" }],
      ["ajouter-au-menu", { recette: "soupe" }],
    );
    e = faire(e, "prendre", { article: art(e, "haricots rouges").id }).etat;
    e = faire(e, "retirer-du-menu", { recette: "chili" }).etat;
    expect(e.menu).toEqual(["soupe"]);
    expect(noms(e)).toEqual(["épices", "haricots rouges", "oignon", "carottes", "pommes de terre"]);
    expect(art(e, "épices").origines).toEqual([{ type: "main" }]);
    expect(art(e, "carottes").origines).toEqual([{ type: "recette", recette: "soupe" }]);
    e = faire(e, "retirer-du-menu", { recette: "soupe" }).etat;
    expect(noms(e)).toEqual(["épices", "haricots rouges"]);
  });

  it("marquer un plat cuisiné le date, le retire du menu et ne touche pas la liste", () => {
    const e1 = etat(["ajouter-au-menu", { recette: "chili" }]);
    const { etat: e2, resultat } = faire(e1, "marquer-cuisinee", { recette: "chili" }, { personne: "sam" });
    expect(e2.menu).toEqual([]);
    expect(e2.cuisines).toEqual([{ id: resultat.cuisine, recette: "chili", jour: JOUR, personne: "sam" }]);
    expect(e2.articles).toEqual(e1.articles);
    expect(statut(e2, "chili")).toBe("cuite");
  });
});

describe("les tampons", () => {
  /** Sept plats cuisinés sur sept jours : gratin le plus ancien, puis soupe… */
  function semaine() {
    let e = base();
    const jours = ["2026-11-10", "2026-11-11", "2026-11-12", "2026-11-13", "2026-11-14", "2026-11-15", "2026-11-16"];
    const plats = ["gratin", "soupe", "chili", "soupe", "chili", "soupe", "chili"];
    plats.forEach((r, i) => { e = faire(e, "marquer-cuisinee", { recette: r }, { jour: jours[i] }).etat; });
    return e;
  }

  it("lit le journal du plus récent au plus ancien", () => {
    const e = semaine();
    expect(journal(e).map((c) => c.jour)[0]).toBe("2026-11-16");
    expect(derniers(e)).toHaveLength(6);
    expect(tampons(e, "chili")).toEqual(["2026-11-16", "2026-11-14", "2026-11-12"]);
  });

  it("enlever le dernier tampon d'un plat parmi les 6 derniers le remet au menu", () => {
    const e = semaine();
    const c = cuisineDu(e, "chili", "2026-11-16");
    const r = faire(e, "enlever-tampon", { cuisine: c.id });
    expect(r.resultat.remis).toBe(true);
    expect(r.etat.menu).toEqual(["chili"]);
    expect(tampons(r.etat, "chili")).toEqual(["2026-11-14", "2026-11-12"]);
    expect(r.etat.articles).toEqual(e.articles);
  });

  it("un tampon plus ancien que le dernier ne remet pas le plat au menu", () => {
    const e = semaine();
    const r = faire(e, "enlever-tampon", { cuisine: cuisineDu(e, "chili", "2026-11-14").id });
    expect(r.resultat.remis).toBe(false);
    expect(r.etat.menu).toEqual([]);
  });

  it("le dernier tampon d'un plat hors des 6 derniers ne le remet pas au menu", () => {
    const e = semaine();
    const r = faire(e, "enlever-tampon", { cuisine: cuisineDu(e, "gratin", "2026-11-10").id });
    expect(r.resultat.remis).toBe(false);
    expect(r.etat.menu).toEqual([]);
    expect(tampons(r.etat, "gratin")).toEqual([]);
  });

  it("deux plats le même jour : le dernier marqué passe d'abord", () => {
    let e = faire(base(), "marquer-cuisinee", { recette: "soupe" }).etat;
    e = faire(e, "marquer-cuisinee", { recette: "gratin" }).etat;
    expect(journal(e).map((c) => c.recette)).toEqual(["gratin", "soupe"]);
  });
});

describe("la liste de courses", () => {
  it("ajoute les basiques qui ne sont pas déjà à prendre", () => {
    let e = faire(base(), "ajouter-article", { nom: "Yaourt nature" }).etat;
    const r = faire(e, "ajouter-basiques");
    expect(r.resultat.ajoutes).toBe(1);
    expect(noms(r.etat)).toEqual(["yaourt nature", "pain au levain"]);
    expect(art(r.etat, "yaourt nature").origines).toEqual([{ type: "main" }, { type: "basique" }]);
    expect(faire(r.etat, "ajouter-basiques").resultat.ajoutes).toBe(0);
  });

  it("un article déjà à prendre n'est pas ajouté une seconde fois", () => {
    const e = faire(base(), "ajouter-article", { nom: "  Carottes " }).etat;
    const r = faire(e, "ajouter-article", { nom: "carotte" });
    expect(r.resultat.deja).toBe(e.articles[0].id);
    expect(r.etat.articles).toHaveLength(1);
    expect(e.articles[0].nom).toBe("carottes");
  });

  it("un article pris ne bloque pas un nouvel ajout du même nom", () => {
    let e = faire(base(), "ajouter-article", { nom: "lait" }).etat;
    e = faire(e, "prendre", { article: e.articles[0].id }).etat;
    e = faire(e, "ajouter-article", { nom: "lait" }).etat;
    expect(e.articles.map((a) => a.pris)).toEqual([true, false]);
  });

  it("ajouter à une enseigne y rattache le produit", () => {
    const e = faire(base(), "ajouter-article", { nom: "Kombucha", enseigne: "marche" }).etat;
    expect(art(e, "kombucha").enseigne).toBe("marche");
    expect(e.enseignes[1].produits).toEqual(["kombucha"]);
  });

  it("deux « prendre » du même article le laissent pris, « reprendre » le remet", () => {
    let e = faire(base(), "ajouter-article", { nom: "lait" }).etat;
    const id = e.articles[0].id;
    e = faire(e, "prendre", { article: id }).etat;
    e = faire(e, "prendre", { article: id }).etat;
    expect(e.articles[0].pris).toBe(true);
    e = faire(e, "reprendre", { article: id }).etat;
    expect(e.articles[0].pris).toBe(false);
  });

  it("retire les articles pris et dit combien", () => {
    let e = etat(["ajouter-article", { nom: "lait" }], ["ajouter-article", { nom: "pain" }], ["ajouter-article", { nom: "riz" }]);
    e = faire(e, "prendre", { article: e.articles[0].id }).etat;
    e = faire(e, "prendre", { article: e.articles[2].id }).etat;
    const r = faire(e, "retirer-pris");
    expect(r.resultat.retires).toBe(2);
    expect(noms(r.etat)).toEqual(["pain"]);
  });

  it("choisir l'enseigne d'un article la retient pour la fois suivante", () => {
    let e = faire(base(), "ajouter-article", { nom: "oignon" }).etat;
    e = faire(e, "choisir-enseigne", { article: e.articles[0].id, enseigne: "marche" }).etat;
    expect(e.enseignes.map((x) => x.produits)).toEqual([[], ["oignon"]]);
    e = faire(e, "retirer-du-menu", { recette: "chili" }).etat;
    e = faire(e, "ajouter-au-menu", { recette: "soupe" }).etat;
    expect(art(e, "oignon").enseigne).toBe("marche");
  });

  it("compte les plats d'où vient un article, sans compter un basique ni un ajout à la main", () => {
    let e = base();
    e.basiques = ["crème"];
    e = faire(e, "ajouter-basiques").etat;
    e = faire(e, "ajouter-article", { nom: "oignon" }).etat;
    e = faire(e, "ajouter-au-menu", { recette: "chili" }).etat;
    e = faire(e, "ajouter-au-menu", { recette: "soupe" }).etat;
    e = faire(e, "ajouter-au-menu", { recette: "gratin" }).etat;
    expect(nombrePlats(art(e, "crème"))).toBe(1);           /* basique et gratin : 1 */
    expect(nombrePlats(art(e, "oignon"))).toBe(2);          /* à la main, chili et soupe : 2 */
    expect(nombrePlats(art(e, "pommes de terre"))).toBe(2); /* soupe et gratin */
    expect(nombrePlats(art(e, "haricots rouges"))).toBe(1);
    e = faire(e, "retirer-du-menu", { recette: "soupe" }).etat;
    expect(nombrePlats(art(e, "oignon"))).toBe(1);
  });

  it("groupe les articles par enseigne, puis « À répartir »", () => {
    const e = etat(["ajouter-au-menu", { recette: "soupe" }]);
    expect(groupes(e).map((g) => [g.cle, g.articles.length])).toEqual([["bio", 1], ["repartir", 2]]);
    expect(groupes(e, { toutes: true }).map((g) => g.cle)).toEqual(["bio", "marche", "repartir"]);
  });
});

describe("les recettes", () => {
  it("enregistre une recette nouvelle en minuscules, ingrédients découpés", () => {
    const r = faire(base(), "enregistrer-recette", { recette: "neuve", nom: "Dal de Lentilles  Corail", texte: "Lentilles corail\nLait de coco, Cumin\n\nlait de coco" });
    expect(r.resultat).toEqual({ ok: true, recette: "neuve", cree: true });
    expect(r.etat.recettes.at(-1)).toEqual({ id: "neuve", nom: "dal de lentilles corail", ingredients: ["lentilles corail", "lait de coco", "cumin"] });
  });

  it("une recette sans ingrédient est permise ; sans nom, non", () => {
    expect(faire(base(), "enregistrer-recette", { recette: "x", nom: "riz", texte: "" }).etat.recettes.at(-1).ingredients).toEqual([]);
    const r = faire(base(), "enregistrer-recette", { recette: "y", nom: "  ", texte: "riz" }, { attendu: false });
    expect(r.resultat).toEqual({ ok: false, erreur: "invalide" });
  });

  it("modifier une recette au menu met la liste à jour", () => {
    let e = etat(["ajouter-au-menu", { recette: "gratin" }]);
    e = faire(e, "enregistrer-recette", { recette: "gratin", nom: "Gratin", texte: "pommes de terre\nreblochon" }).etat;
    expect(noms(e)).toEqual(["pommes de terre", "reblochon"]);
  });

  it("enregistrer une recette supprimée entre-temps la recrée", () => {
    let e = faire(base(), "supprimer-recette", { recette: "soupe" }).etat;
    e = faire(e, "enregistrer-recette", { recette: "soupe", nom: "soupe", texte: "poireaux" }).etat;
    expect(e.recettes.find((r) => r.id === "soupe").ingredients).toEqual(["poireaux"]);
  });

  it("supprimer une recette au menu retire ses ingrédients à prendre et ses plats cuisinés", () => {
    let e = etat(["marquer-cuisinee", { recette: "chili" }], ["ajouter-au-menu", { recette: "chili" }], ["ajouter-au-menu", { recette: "soupe" }]);
    e = faire(e, "supprimer-recette", { recette: "chili" }).etat;
    expect(e.recettes.map((r) => r.id)).toEqual(["soupe", "gratin"]);
    expect(e.menu).toEqual(["soupe"]);
    expect(e.cuisines).toEqual([]);
    expect(noms(e)).toEqual(["oignon", "carottes", "pommes de terre"]);
  });

  it("cherche dans les noms et les ingrédients, trie A–Z ou par dernière fois cuisinée", () => {
    const e = etat(["marquer-cuisinee", { recette: "soupe" }, { jour: "2026-11-01" }], ["marquer-cuisinee", { recette: "chili" }, { jour: "2026-11-05" }]);
    expect(bibliotheque(e).map((x) => x.r.id)).toEqual(["chili", "gratin", "soupe"]);
    expect(bibliotheque(e, { tri: "date" }).map((x) => x.r.id)).toEqual(["gratin", "soupe", "chili"]);
    expect(bibliotheque(e, { recherche: "Pomme" })).toEqual([{ r: e.recettes[1], avec: "pommes de terre" }, { r: e.recettes[2], avec: "pommes de terre" }].sort((a, b) => a.r.nom.localeCompare(b.r.nom, "fr")));
    expect(bibliotheque(e, { recherche: "chili" }).map((x) => x.r.id)).toEqual(["chili"]);
  });
});

describe("le foyer", () => {
  it("un nouveau basique rejoint la liste s'il n'y est pas déjà à prendre", () => {
    let e = faire(base(), "ajouter-basique", { nom: "Œufs bio" }).etat;
    expect(e.basiques).toEqual(["yaourts nature", "pain au levain", "œufs bio"]);
    expect(noms(e)).toEqual(["œufs bio"]);
    e = faire(e, "ajouter-basique", { nom: "œuf bio" }).etat;
    expect(e.basiques).toHaveLength(3);
    e = faire(e, "retirer-basique", { nom: "œufs bio" }).etat;
    expect(e.basiques).toHaveLength(2);
  });

  it("le garde-manger a deux rayons, sec par défaut ; ajouter dans l'autre rayon y déplace le produit", () => {
    let e = faire(base(), "ajouter-garde", { nom: "Riz" }).etat;
    e = faire(e, "ajouter-garde", { nom: "yaourts", rayon: "frais" }).etat;
    expect(e.garde).toEqual([{ nom: "riz", rayon: "sec" }, { nom: "yaourts", rayon: "frais" }]);
    expect(gardeDu(e, "frais").map((g) => g.nom)).toEqual(["yaourts"]);
    e = faire(e, "ajouter-garde", { nom: "yaourt", rayon: "sec" }).etat;
    expect(e.garde).toEqual([{ nom: "riz", rayon: "sec" }, { nom: "yaourts", rayon: "sec" }]);
    expect(appliquer(e, { id: "x", nom: "ajouter-garde", params: { nom: "lait", rayon: "congélateur" } }, { jour: JOUR }).resultat.erreur).toBe("invalide");
  });

  it("ajouter au garde-manger retire aussitôt l'ingrédient à prendre de la liste, quelle que soit son origine", () => {
    let e = etat(["ajouter-au-menu", { recette: "chili" }], ["ajouter-au-menu", { recette: "soupe" }], ["ajouter-article", { nom: "lait" }]);
    e = faire(e, "prendre", { article: art(e, "lait").id }).etat;
    e = faire(e, "ajouter-article", { nom: "lait" }).etat; /* un second lait, à prendre */
    const r = faire(e, "ajouter-garde", { nom: "Oignons" });
    expect(r.resultat.retires).toBe(1);
    expect(noms(r.etat)).not.toContain("oignon");
    const r2 = faire(r.etat, "ajouter-garde", { nom: "lait" });
    expect(r2.resultat.retires).toBe(1);
    expect(r2.etat.articles.filter((a) => a.nom === "lait").map((a) => a.pris)).toEqual([true]); /* le lait déjà pris reste */
  });

  it("retirer du garde-manger remet l'ingrédient dans la liste s'il sert à des plats au menu", () => {
    let e = etat(["ajouter-garde", { nom: "oignon" }], ["ajouter-au-menu", { recette: "chili" }], ["ajouter-au-menu", { recette: "soupe" }]);
    expect(noms(e)).not.toContain("oignon");
    e = faire(e, "retirer-garde", { nom: "oignons" }).etat;
    expect(e.garde).toEqual([]);
    expect(art(e, "oignon").origines).toEqual([{ type: "recette", recette: "chili" }, { type: "recette", recette: "soupe" }]);
    e = faire(e, "ajouter-garde", { nom: "sel" }).etat;
    const avant = e.articles;
    e = faire(e, "retirer-garde", { nom: "sel" }).etat;
    expect(e.articles).toEqual(avant); /* aucun plat au menu n'en a besoin */
  });

  it("une enseigne garde sa casse et prend l'encre suivante", () => {
    let e = base();
    for (const n of ["Lidl", "Carrefour", "Grand Frais", "Le Fournil", "V and B"]) e = faire(e, "ajouter-enseigne", { nom: n }).etat;
    expect(e.enseignes.map((x) => x.teinte)).toEqual([1, 2, 3, 4, 5, 6, 1]);
    expect(e.enseignes[3].nom).toBe("Carrefour");
  });

  it("renomme, déplace et supprime une enseigne ; ses articles repassent « À répartir »", () => {
    let e = etat(["ajouter-au-menu", { recette: "chili" }]);
    e = faire(e, "renommer-enseigne", { enseigne: "bio", nom: "  " }).etat;
    expect(e.enseignes[0].nom).toBe("Biocoop");
    e = faire(e, "renommer-enseigne", { enseigne: "bio", nom: "Biocoop  Wazemmes" }).etat;
    e = faire(e, "deplacer-enseigne", { enseigne: "bio", sens: 1 }).etat;
    expect(e.enseignes.map((x) => x.id)).toEqual(["marche", "bio"]);
    e = faire(e, "deplacer-enseigne", { enseigne: "bio", sens: 1 }).etat;
    expect(e.enseignes.map((x) => x.id)).toEqual(["marche", "bio"]);
    e = faire(e, "supprimer-enseigne", { enseigne: "bio" }).etat;
    expect(e.enseignes.map((x) => x.id)).toEqual(["marche"]);
    expect(art(e, "oignon").enseigne).toBeNull();
  });

  it("pose une enseigne à sa place, en tête ou après une autre ; Courses suit cet ordre", () => {
    let e = base();
    for (const n of ["Lidl", "Fournil"]) e = faire(e, "ajouter-enseigne", { nom: n }).etat;
    const [bio, marche, lidl, fournil] = e.enseignes.map((x) => x.id);
    e = faire(e, "placer-enseigne", { enseigne: fournil }).etat;
    expect(e.enseignes.map((x) => x.id)).toEqual([fournil, bio, marche, lidl]);
    e = faire(e, "placer-enseigne", { enseigne: fournil, apres: marche }).etat;
    expect(e.enseignes.map((x) => x.id)).toEqual([bio, marche, fournil, lidl]);
    e = faire(e, "placer-enseigne", { enseigne: bio, apres: lidl }).etat;
    expect(e.enseignes.map((x) => x.id)).toEqual([marche, fournil, lidl, bio]);
    e = faire(e, "ajouter-produit", { enseigne: lidl, nom: "pain" }).etat;
    e = faire(e, "ajouter-produit", { enseigne: marche, nom: "poireaux" }).etat;
    e = faire(e, "ajouter-article", { nom: "pain" }).etat;
    e = faire(e, "ajouter-article", { nom: "poireaux" }).etat;
    expect(groupes(e).map((g) => g.cle)).toEqual([marche, lidl]);
    expect(faire(e, "placer-enseigne", { enseigne: bio, apres: "rien" }, { attendu: false }).resultat.erreur).toBe("introuvable");
  });

  it("un produit rattaché entraîne les articles de ce nom, un produit retiré les remet à répartir", () => {
    let e = etat(["ajouter-au-menu", { recette: "soupe" }]);
    e = faire(e, "ajouter-produit", { enseigne: "marche", nom: "Pommes de terre" }).etat;
    expect(art(e, "pommes de terre").enseigne).toBe("marche");
    e = faire(e, "retirer-produit", { enseigne: "marche", nom: "pommes de terre" }).etat;
    expect(art(e, "pommes de terre").enseigne).toBeNull();
    expect(e.enseignes[1].produits).toEqual([]);
  });
});

describe("appliquer", () => {
  it("rend introuvable pour une ligne absente, sans toucher l'état", () => {
    const e = base();
    for (const [nom, params] of [["ajouter-au-menu", { recette: "rien" }], ["prendre", { article: "rien" }], ["enlever-tampon", { cuisine: "rien" }], ["supprimer-enseigne", { enseigne: "rien" }], ["choisir-enseigne", { article: "rien", enseigne: "bio" }]]) {
      const r = faire(e, nom, params, { attendu: false });
      expect(r.resultat).toEqual({ ok: false, erreur: "introuvable" });
      expect(r.etat).toBe(e);
    }
  });

  it("rend invalide pour des paramètres mal formés ou un geste inconnu", () => {
    const e = base();
    expect(appliquer(e, { id: "x", nom: "prendre", params: {} }, { jour: JOUR }).resultat.erreur).toBe("invalide");
    expect(appliquer(e, { id: "x", nom: "prendre", params: { article: 3 } }, { jour: JOUR }).resultat.erreur).toBe("invalide");
    expect(appliquer(e, { id: "x", nom: "deplacer-enseigne", params: { enseigne: "bio", sens: 2 } }, { jour: JOUR }).resultat.erreur).toBe("invalide");
    expect(appliquer(e, { id: "x", nom: "prendre", params: { article: "a", autre: 1 } }, { jour: JOUR }).resultat.erreur).toBe("invalide");
    expect(appliquer(e, { id: "x", nom: "danser", params: {} }, { jour: JOUR }).resultat.erreur).toBe("geste-inconnu");
  });

  it("ne modifie jamais l'état reçu, et rend le même état pour le même geste (déterminisme)", () => {
    const e = etat(["ajouter-au-menu", { recette: "chili" }], ["ajouter-basiques"], ["marquer-cuisinee", { recette: "gratin" }]);
    const gele = JSON.stringify(e);
    const exemples = {
      "ajouter-au-menu": { recette: "soupe" }, "retirer-du-menu": { recette: "chili" }, "marquer-cuisinee": { recette: "chili" },
      "enlever-tampon": { cuisine: e.cuisines[0].id }, "ajouter-basiques": {}, "ajouter-article": { nom: "riz" },
      prendre: { article: e.articles[0].id }, reprendre: { article: e.articles[0].id }, "retirer-pris": {},
      "choisir-enseigne": { article: e.articles[0].id, enseigne: "marche" }, "enregistrer-recette": { recette: "chili", nom: "chili", texte: "maïs" },
      "supprimer-recette": { recette: "chili" }, "ajouter-basique": { nom: "thé" }, "retirer-basique": { nom: "pain au levain" },
      "ajouter-garde": { nom: "sel" }, "retirer-garde": { nom: "sel" }, "ajouter-enseigne": { nom: "Lidl" },
      "renommer-enseigne": { enseigne: "bio", nom: "Bio" }, "deplacer-enseigne": { enseigne: "bio", sens: 1 }, "placer-enseigne": { enseigne: "marche" },
      "supprimer-enseigne": { enseigne: "bio" }, "ajouter-produit": { enseigne: "bio", nom: "riz" }, "retirer-produit": { enseigne: "bio", nom: "oignons" },
    };
    expect(Object.keys(exemples).sort()).toEqual(Object.keys(GESTES).sort());
    for (const [nom, params] of Object.entries(exemples)) {
      const geste = { id: "meme-geste", nom, params };
      const a = appliquer(e, geste, { jour: JOUR, personne: "alex" });
      const b = appliquer(e, geste, { jour: JOUR, personne: "alex" });
      expect(a).toEqual(b);
      expect(JSON.stringify(e)).toBe(gele);
    }
  });

  it("refuse un geste qui dépasserait un plafond, sans empêcher de rétrécir", () => {
    const texte = Array.from({ length: PLAFONDS.ingredients + 1 }, (_, i) => `ingrédient ${i}`).join(",");
    const r = appliquer(base(), { id: "g", nom: "enregistrer-recette", params: { recette: "x", nom: "trop", texte } }, { jour: JOUR });
    expect(r.resultat).toEqual({ ok: false, erreur: "invalide" });
    const plein = base();
    plein.garde = Array.from({ length: PLAFONDS.garde + 3 }, (_, i) => ({ nom: `produit ${i}`, rayon: "sec" }));
    expect(appliquer(plein, { id: "g", nom: "ajouter-garde", params: { nom: "encore un" } }, { jour: JOUR }).resultat.ok).toBe(false);
    expect(appliquer(plein, { id: "g", nom: "retirer-garde", params: { nom: "produit 0" } }, { jour: JOUR }).resultat.ok).toBe(true);
  });

  it("donne à chaque geste un schéma de paramètres", () => {
    expect(schemaParams("ajouter-article")).toEqual({
      type: "object", additionalProperties: false, required: ["nom"],
      properties: { nom: { type: "string", maxLength: 4000 }, enseigne: { type: "string", minLength: 1, maxLength: 120 } },
    });
  });
});
