import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import { mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { construireApp } from "./app.js";
import { baseDeTest } from "./donnees/base-test.js";
import { analyserFoyers, annuaire } from "./identite/foyers.js";
import { GESTES } from "../regles/index.js";

const FOYERS = analyserFoyers(`
foyers:
  - id: wazemmes
    depart: origine
    personnes: [{ identifiant: alex, prenom: Alex }, { identifiant: sam, prenom: Sam }]
  - id: fives
    personnes: [{ identifiant: lou, prenom: Lou }]
`);

let b, app;
const dist = mkdtempSync(join(tmpdir(), "cambuse-dist-"));
mkdirSync(join(dist, "assets"));
writeFileSync(join(dist, "index.html"), "<!doctype html><title>Cambuse</title>");
writeFileSync(join(dist, "assets", "app-123.js"), "console.log(1)");

const comme = (qui) => ({ "remote-user": qui });
const geste = (nom, params = {}, qui = "alex", id = randomUUID()) =>
  app.inject({ method: "POST", url: `/api/gestes/${nom}`, headers: comme(qui), payload: { id, ...params } });

beforeAll(async () => {
  b = await baseDeTest();
  await b.db.accorderFoyers(FOYERS);
  app = await construireApp({ db: b.db, annuaire: annuaire(FOYERS), dist, maintenant: () => new Date("2026-11-22T23:30:00Z") });
});
afterAll(async () => { await app?.close(); await b?.detruire(); });

describe("api", () => {
  it("rend l'état du foyer, sa version et le jour de Paris", async () => {
    const r = await app.inject({ url: "/api/etat", headers: comme("sam") });
    expect(r.statusCode).toBe(200);
    const { version, jour, etat } = r.json();
    expect(version).toBe(0);
    expect(jour).toBe("2026-11-23"); /* 23 h 30 UTC : déjà le 23 à Paris */
    expect(etat.recettes).toHaveLength(26);
    expect(r.headers["cache-control"]).toBe("no-store");
  });

  it("a une route par geste de regles", async () => {
    for (const nom of Object.keys(GESTES)) {
      const r = await app.inject({ method: "POST", url: `/api/gestes/${nom}`, headers: comme("lou"), payload: { id: "pas-un-uuid" } });
      expect(r.statusCode, nom).toBe(400);
    }
  });

  it("applique un geste de bout en bout et incrémente la version", async () => {
    const { etat } = (await app.inject({ url: "/api/etat", headers: comme("alex") })).json();
    const r = await geste("ajouter-au-menu", { recette: etat.recettes[0].id });
    expect(r.statusCode).toBe(200);
    expect(r.json()).toEqual({ version: 1, resultat: { ok: true }, contexte: { jour: "2026-11-23", personne: "alex" } });
    const relu = (await app.inject({ url: "/api/etat", headers: comme("sam") })).json();
    expect(relu.version).toBe(1);
    expect(relu.etat.menu).toEqual([etat.recettes[0].id]);
  });

  it("date un plat cuisiné du jour de Paris avec la personne de la requête", async () => {
    const { etat } = (await app.inject({ url: "/api/etat", headers: comme("sam") })).json();
    await geste("marquer-cuisinee", { recette: etat.recettes[1].id }, "sam");
    const relu = (await app.inject({ url: "/api/etat", headers: comme("sam") })).json();
    expect(relu.etat.cuisines.at(-1)).toMatchObject({ jour: "2026-11-23", personne: "sam" });
  });

  it("répond geste inconnu, corps invalide, ligne introuvable", async () => {
    expect((await geste("danser")).json()).toEqual({ erreur: "geste-inconnu" });
    expect((await geste("danser")).statusCode).toBe(404);
    const invalide = await geste("prendre", { article: "a", autre: "b" });
    expect([invalide.statusCode, invalide.json()]).toEqual([400, { erreur: "invalide" }]);
    const introuvable = await geste("prendre", { article: "rien" });
    expect(introuvable.statusCode).toBe(404);
    expect(introuvable.json()).toMatchObject({ erreur: "introuvable" });
    const vide = await geste("ajouter-article", { nom: "   " });
    expect(vide.statusCode).toBe(400);
  });

  it("refuse un corps qui n'est pas du JSON", async () => {
    const r = await app.inject({ method: "POST", url: "/api/gestes/retirer-pris", headers: { ...comme("alex"), "content-type": "text/plain" }, payload: "{}" });
    expect(r.statusCode).toBe(415);
  });

  it("ne rejoue pas un même identifiant envoyé deux fois", async () => {
    const id = randomUUID();
    const a = await geste("ajouter-article", { nom: "lait d'avoine" }, "lou", id);
    const c = await geste("ajouter-article", { nom: "lait d'avoine" }, "lou", id);
    expect(c.json()).toEqual(a.json());
    expect((await app.inject({ url: "/api/etat", headers: comme("lou") })).json().etat.articles).toHaveLength(1);
  });

  it("ne laisse jamais une personne lire ou modifier un autre foyer", async () => {
    const wazemmes = (await app.inject({ url: "/api/etat", headers: comme("alex") })).json();
    const fives = (await app.inject({ url: "/api/etat", headers: comme("lou") })).json();
    expect(fives.etat.recettes).toEqual([]);
    const r = await geste("supprimer-recette", { recette: wazemmes.etat.recettes[0].id }, "lou");
    expect(r.statusCode).toBe(404);
    const volee = await geste("enregistrer-recette", { recette: wazemmes.etat.recettes[1].id, nom: "volée", texte: "x" }, "lou");
    expect([volee.statusCode, volee.json().erreur]).toEqual([400, "invalide"]);
    const article = wazemmes.etat.articles[0].id;
    expect((await geste("prendre", { article }, "lou")).statusCode).toBe(404);
    expect((await app.inject({ url: "/api/etat", headers: comme("alex") })).json().version).toBe(wazemmes.version);
  });

  it("sert les fichiers du build, index.html pour les adresses de page, 404 en JSON sous /api", async () => {
    const page = await app.inject("/recettes/12");
    expect(page.statusCode).toBe(200);
    expect(page.body).toContain("<title>Cambuse</title>");
    expect(page.headers["content-security-policy"]).toContain("default-src 'self'");
    expect(page.headers["permissions-policy"]).toContain("camera=()");
    expect(page.headers["strict-transport-security"]).toBeUndefined(); /* hors production */
    const asset = await app.inject("/assets/app-123.js");
    expect(asset.headers["cache-control"]).toContain("immutable");
    const api = await app.inject({ url: "/api/rien", headers: comme("alex") });
    expect([api.statusCode, api.json()]).toEqual([404, { erreur: "introuvable" }]);
  });

  it("répond aux sondes", async () => {
    expect((await app.inject("/api/sante")).json()).toEqual({ ok: true });
    expect((await app.inject("/api/pret")).json()).toEqual({ ok: true });
  });
});
