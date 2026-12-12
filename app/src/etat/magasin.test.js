import { describe, it, expect, vi } from "vitest";
import { creerMagasin } from "./magasin.js";
import { appliquer, etatVide } from "../../../regles/index.js";

const JOUR = "2026-11-22";
function depart() {
  const e = etatVide();
  e.recettes = [{ id: "soupe", nom: "soupe", ingredients: ["carottes", "oignon"] }, { id: "dal", nom: "dal", ingredients: ["lentilles"] }];
  return e;
}

/** Un faux serveur : il applique les gestes avec les mêmes règles, et répond quand on le lui dit. */
function fauxServeur(etatInitial = depart()) {
  let version = 0, etat = etatInitial;
  const enAttente = [];
  const journal = [];
  const appliquerIci = (geste, personne = "alex") => {
    const contexte = { jour: JOUR, personne };
    const r = appliquer(etat, geste, contexte);
    if (!r.resultat.ok) return { ok: false, statut: r.resultat.erreur === "introuvable" ? 404 : 400, erreur: r.resultat.erreur };
    etat = r.etat; version++;
    const ev = { version, id: geste.id, nom: geste.nom, params: geste.params, contexte };
    journal.push(ev);
    return { ok: true, version, resultat: r.resultat, contexte, ev };
  };
  return {
    lire: () => ({ version, etat }),
    journal,
    /* envoyer() du magasin : la réponse attend qu'on la libère */
    envoyer: (geste) => new Promise((resolve) => enAttente.push({ geste, resolve })),
    async repondre(n = 1) {
      for (const { geste, resolve } of enAttente.splice(0, n)) resolve(appliquerIci(geste));
      await new Promise((r) => setTimeout(r, 0));
    },
    async refuser(statut = 404) {
      const { resolve } = enAttente.shift();
      resolve({ ok: false, statut, erreur: "introuvable" });
      await new Promise((r) => setTimeout(r, 0));
    },
    autreAppareil: (nom, params, personne = "sam") => appliquerIci({ id: `autre-${Math.random()}`, nom, params }, personne),
    relire: async () => ({ version, etat }),
  };
}

function magasinSur(serveur, options = {}) {
  let n = 0;
  return creerMagasin({ confirme: serveur.lire(), personne: "alex", envoyer: serveur.envoyer, relire: serveur.relire, jour: () => JOUR, nouvelId: () => `moi-${++n}`, ...options });
}

describe("le magasin du navigateur", () => {
  it("affiche un geste aussitôt, et sa confirmation ne change rien à l'affichage", async () => {
    const s = fauxServeur(), m = magasinSur(s);
    const vu = vi.fn();
    m.abonner(vu);
    m.faire("ajouter-au-menu", { recette: "soupe" });
    expect(m.lire().menu).toEqual(["soupe"]);
    expect(m.enAttente()).toBe(1);
    expect(vu).toHaveBeenCalledTimes(1);
    const avant = m.lire();
    await s.repondre();
    expect(m.version()).toBe(1);
    expect(m.enAttente()).toBe(0);
    expect(m.lire()).toEqual(avant);
    /* L'événement du flux, arrivé après la réponse, est ignoré */
    m.recevoir("geste", s.journal[0]);
    expect(m.version()).toBe(1);
  });

  it("rend le résultat local tout de suite (article déjà à prendre, basiques ajoutés)", () => {
    const s = fauxServeur(), m = magasinSur(s);
    const a = m.faire("ajouter-article", { nom: "riz" });
    expect(a.ok).toBe(true);
    const b = m.faire("ajouter-article", { nom: "Riz" });
    expect(b.deja).toBe(a.article);
    expect(m.enAttente()).toBe(1); /* le second n'a rien changé : rien n'est envoyé */
  });

  it("intercale un geste d'un autre appareil arrivé avant la confirmation du mien", async () => {
    const s = fauxServeur(), m = magasinSur(s);
    m.faire("ajouter-au-menu", { recette: "soupe" });
    const autre = s.autreAppareil("ajouter-au-menu", { recette: "dal" });
    m.recevoir("geste", autre.ev);
    expect(m.version()).toBe(1);
    expect(m.lire().menu).toEqual(["dal", "soupe"]); /* le mien, toujours en attente, rejoué par-dessus */
    await s.repondre();
    expect(m.version()).toBe(2);
    expect(m.lire()).toEqual(s.lire().etat);
  });

  it("attend l'événement manquant quand ma réponse arrive avant celui d'un autre", async () => {
    const s = fauxServeur(), m = magasinSur(s);
    m.faire("ajouter-au-menu", { recette: "soupe" });
    const autre = s.autreAppareil("ajouter-au-menu", { recette: "dal" });
    await s.repondre(); /* ma version 2 arrive ; la version 1 (l'autre) pas encore */
    expect(m.version()).toBe(0);
    m.recevoir("geste", autre.ev);
    expect(m.version()).toBe(2);
    expect(m.lire()).toEqual(s.lire().etat);
    expect(m.enAttente()).toBe(0);
  });

  it("revient en arrière quand un geste est refusé, et le signale", async () => {
    const s = fauxServeur(), m = magasinSur(s);
    const erreur = vi.fn();
    m.surErreur(erreur);
    m.faire("ajouter-au-menu", { recette: "soupe" });
    await s.refuser(404);
    expect(m.lire().menu).toEqual([]);
    expect(m.lire().articles).toEqual([]);
    expect(erreur).toHaveBeenCalledWith("introuvable");
  });

  it("refait un essai après une coupure, avec le même identifiant", async () => {
    vi.useFakeTimers();
    const ids = [];
    const envoyer = (g) => {
      ids.push(g.id);
      return ids.length === 1 ? Promise.reject(new Error("coupure")) : Promise.resolve({ ok: true, version: 1, resultat: { ok: true }, contexte: { jour: JOUR, personne: "alex" } });
    };
    const m = creerMagasin({ confirme: { version: 0, etat: depart() }, personne: "alex", envoyer, relire: async () => null, jour: () => JOUR, nouvelId: () => "g1" });
    m.faire("ajouter-garde", { nom: "sel" });
    await vi.advanceTimersByTimeAsync(1000);
    expect(ids).toEqual(["g1", "g1"]);
    expect(m.version()).toBe(1);
    expect(m.enAttente()).toBe(0);
    vi.useRealTimers();
  });

  it("relit l'état quand le flux saute une version", async () => {
    const s = fauxServeur(), m = magasinSur(s);
    s.autreAppareil("ajouter-au-menu", { recette: "dal" });
    const deux = s.autreAppareil("ajouter-garde", { nom: "sel" });
    m.recevoir("geste", deux.ev);
    await new Promise((r) => setTimeout(r, 0));
    expect(m.version()).toBe(2);
    expect(m.lire()).toEqual(s.lire().etat);
  });

  it("relit l'état sur « recharger », en gardant mes gestes en attente", async () => {
    const s = fauxServeur(), m = magasinSur(s);
    s.autreAppareil("ajouter-au-menu", { recette: "dal" });
    m.faire("ajouter-garde", { nom: "sel" });
    m.recevoir("recharger", {});
    await new Promise((r) => setTimeout(r, 0));
    expect(m.version()).toBe(1);
    expect(m.lire().menu).toEqual(["dal"]);
    expect(m.lire().garde).toEqual([{ nom: "sel", rayon: "sec" }]);
    await s.repondre();
    expect(m.lire()).toEqual(s.lire().etat);
  });

  it("signale aux saisies les gestes des autres appareils, pas les miens", async () => {
    const s = fauxServeur(), m = magasinSur(s);
    const externe = vi.fn();
    m.surGesteExterne(externe);
    m.faire("enregistrer-recette", { recette: "soupe", nom: "soupe", texte: "poireaux" });
    await s.repondre();
    expect(externe).not.toHaveBeenCalled();
    const autre = s.autreAppareil("supprimer-recette", { recette: "dal" });
    m.recevoir("geste", autre.ev);
    expect(externe).toHaveBeenCalledWith(expect.objectContaining({ nom: "supprimer-recette", params: { recette: "dal" } }));
  });

  it("deux appareils qui font des gestes en même temps finissent comme le serveur", async () => {
    const s = fauxServeur();
    const a = magasinSur(s), b = creerMagasin({ confirme: s.lire(), personne: "sam", envoyer: s.envoyer, relire: s.relire, jour: () => JOUR, nouvelId: (() => { let n = 0; return () => `sam-${++n}`; })() });
    a.faire("ajouter-au-menu", { recette: "soupe" });
    b.faire("ajouter-au-menu", { recette: "dal" });
    a.faire("ajouter-article", { nom: "pain" });
    await s.repondre(3);
    for (const ev of s.journal) { a.recevoir("geste", ev); b.recevoir("geste", ev); }
    expect(a.lire()).toEqual(s.lire().etat);
    expect(b.lire()).toEqual(s.lire().etat);
  });
});
