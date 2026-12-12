import { describe, it, expect } from "vitest";
import Fastify from "fastify";
import { analyserFoyers, annuaire, FoyersInvalides } from "./foyers.js";
import { brancherIdentite } from "./requete.js";

const FICHIER = `
foyers:
  - id: wazemmes
    depart: origine
    personnes:
      - identifiant: alex
        prenom: Alex
      - identifiant: sam
        prenom: Sam
  - id: fives
    personnes:
      - identifiant: lou
        prenom: Lou
`;

describe("foyers.yaml", () => {
  it("lit les foyers et leurs personnes, dans l'ordre du fichier", () => {
    expect(analyserFoyers(FICHIER)).toEqual([
      { id: "wazemmes", depart: "origine", personnes: [{ identifiant: "alex", prenom: "Alex" }, { identifiant: "sam", prenom: "Sam" }] },
      { id: "fives", personnes: [{ identifiant: "lou", prenom: "Lou" }] },
    ]);
  });

  it("refuse une personne dans deux foyers, en disant la ligne", () => {
    const texte = FICHIER.replace("identifiant: lou", "identifiant: sam");
    expect(() => analyserFoyers(texte)).toThrow(FoyersInvalides);
    expect(() => analyserFoyers(texte)).toThrow(/ligne 12 : « sam » est déjà dans le foyer « wazemmes »/);
  });

  it("refuse un identifiant de foyer mal formé, un prénom vide, un foyer sans personne", () => {
    expect(() => analyserFoyers(FICHIER.replace("id: fives", "id: Fives Lille"))).toThrow(/mal formé/);
    expect(() => analyserFoyers(FICHIER.replace("prenom: Lou", "prenom: ' '"))).toThrow(/pas de prénom/);
    expect(() => analyserFoyers("foyers:\n  - id: vide\n    personnes: []\n")).toThrow(/aucune personne/);
    expect(() => analyserFoyers("autre: 1")).toThrow(/« foyers » manque/);
    expect(() => analyserFoyers(FICHIER.replace("id: fives", "id: wazemmes"))).toThrow(/deux fois/);
  });
});

async function appDeTest(options = {}) {
  const app = Fastify();
  brancherIdentite(app, { annuaire: annuaire(analyserFoyers(FICHIER)), deconnexion: "https://auth.exemple/logout", ...options });
  app.get("/api/qui", async (r) => ({ personne: r.personne, foyer: r.foyer }));
  app.get("/api/sante", async () => ({ ok: true }));
  return app;
}

describe("l'identité d'une requête", () => {
  it("401 sans Remote-User, 403 hors du fichier, la personne et son foyer sinon", async () => {
    const app = await appDeTest();
    expect((await app.inject("/api/qui")).statusCode).toBe(401);
    const r403 = await app.inject({ url: "/api/qui", headers: { "remote-user": "inconnu" } });
    expect(r403.statusCode).toBe(403);
    expect(r403.json()).toEqual({ erreur: "aucun-foyer", deconnexion: "https://auth.exemple/logout" });
    const ok = await app.inject({ url: "/api/qui", headers: { "remote-user": "sam" } });
    expect(ok.json()).toEqual({ personne: { identifiant: "sam", prenom: "Sam" }, foyer: "wazemmes" });
  });

  it("laisse passer les sondes sans identité", async () => {
    const app = await appDeTest();
    expect((await app.inject("/api/sante")).statusCode).toBe(200);
  });

  it("CAMBUSE_DEV_USER tient lieu d'en-tête, et l'en-tête réel passe avant", async () => {
    const app = await appDeTest({ devUser: "alex" });
    expect((await app.inject("/api/qui")).json().personne.identifiant).toBe("alex");
    expect((await app.inject({ url: "/api/qui", headers: { "remote-user": "lou" } })).json().foyer).toBe("fives");
  });

  it("/api/moi donne la personne, toutes celles du foyer et l'adresse de déconnexion", async () => {
    const app = await appDeTest();
    const r = await app.inject({ url: "/api/moi", headers: { "remote-user": "alex" } });
    expect(r.json()).toEqual({
      personne: { identifiant: "alex", prenom: "Alex" },
      foyer: { id: "wazemmes", personnes: [{ identifiant: "alex", prenom: "Alex" }, { identifiant: "sam", prenom: "Sam" }] },
      deconnexion: "https://auth.exemple/logout",
    });
  });
});
