import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import { construireApp } from "../app.js";
import { baseDeTest } from "../donnees/base-test.js";
import { analyserFoyers, annuaire } from "../identite/foyers.js";

const FOYERS = analyserFoyers(`
foyers:
  - id: wazemmes
    personnes: [{ identifiant: alex, prenom: Alex }, { identifiant: sam, prenom: Sam }]
  - id: fives
    personnes: [{ identifiant: lou, prenom: Lou }]
`);

let b, app, adresse;

beforeAll(async () => {
  b = await baseDeTest();
  await b.db.accorderFoyers(FOYERS);
  app = await construireApp({ db: b.db, annuaire: annuaire(FOYERS), battement: 200 });
  adresse = await app.listen({ port: 0, host: "127.0.0.1" });
});
afterAll(async () => { await app?.close(); await b?.detruire(); });

/** Ouvre un flux et lit ses événements au fil de l'eau. */
async function ouvrirFlux(qui, { depuis, lastEventId } = {}) {
  const ctrl = new AbortController();
  const headers = { "remote-user": qui, ...(lastEventId !== undefined ? { "last-event-id": String(lastEventId) } : {}) };
  const res = await fetch(`${adresse}/api/flux${depuis !== undefined ? `?depuis=${depuis}` : ""}`, { headers, signal: ctrl.signal });
  const lecteur = res.body.getReader();
  const decodeur = new TextDecoder();
  const recus = [];
  let tampon = "", pings = 0;
  const attentes = [];
  (async () => {
    try {
      for (;;) {
        const { value, done } = await lecteur.read();
        if (done) break;
        tampon += decodeur.decode(value, { stream: true });
        let i;
        while ((i = tampon.indexOf("\n\n")) >= 0) {
          const bloc = tampon.slice(0, i);
          tampon = tampon.slice(i + 2);
          if (bloc.startsWith(": ping")) { pings++; continue; }
          const ev = {};
          for (const l of bloc.split("\n")) {
            const [k, ...v] = l.split(": ");
            if (k === "event") ev.event = v.join(": ");
            if (k === "data") ev.data = JSON.parse(v.join(": "));
            if (k === "id") ev.id = Number(v.join(": "));
          }
          if (ev.event) recus.push(ev);
          attentes.splice(0).forEach((f) => f());
        }
      }
    } catch { /* fermé */ }
  })();
  const jusqua = async (test, ms = 3000) => {
    const fin = Date.now() + ms;
    while (!test(recus)) {
      if (Date.now() > fin) throw new Error(`attente dépassée : ${JSON.stringify(recus)}`);
      await new Promise((r) => { attentes.push(r); setTimeout(r, 50); });
    }
    return recus;
  };
  return { res, recus, jusqua, pings: () => pings, fermer: () => ctrl.abort() };
}

const geste = (nom, params, qui) => fetch(`${adresse}/api/gestes/${nom}`, {
  method: "POST", headers: { "content-type": "application/json", "remote-user": qui }, body: JSON.stringify({ id: randomUUID(), ...params }),
}).then((r) => r.json());

describe("synchro", () => {
  it("diffuse un geste à tous les appareils du foyer, et à eux seuls", async () => {
    const a = await ouvrirFlux("alex"), s = await ouvrirFlux("sam"), l = await ouvrirFlux("lou");
    expect(a.res.headers.get("content-type")).toContain("text/event-stream");
    await a.jusqua((r) => r.some((e) => e.event === "bonjour"));
    await s.jusqua((r) => r.some((e) => e.event === "bonjour"));
    await l.jusqua((r) => r.some((e) => e.event === "bonjour"));
    const r = await geste("ajouter-article", { nom: "lait" }, "sam");
    expect(r.version).toBe(1);
    for (const f of [a, s]) {
      const ev = (await f.jusqua((x) => x.some((e) => e.event === "geste"))).find((e) => e.event === "geste");
      expect(ev).toMatchObject({ id: 1, data: { version: 1, nom: "ajouter-article", params: { nom: "lait" }, contexte: { personne: "sam" } } });
    }
    await new Promise((res) => setTimeout(res, 150));
    expect(l.recus.filter((e) => e.event === "geste")).toEqual([]);
    [a, s, l].forEach((f) => f.fermer());
  });

  it("rattrape les gestes manqués dans l'ordre, puis dit bonjour", async () => {
    await geste("ajouter-article", { nom: "pain" }, "alex");
    await geste("ajouter-article", { nom: "riz" }, "alex");
    const f = await ouvrirFlux("sam", { lastEventId: 1 });
    const recus = await f.jusqua((r) => r.some((e) => e.event === "bonjour"));
    expect(recus.map((e) => [e.event, e.id])).toEqual([["geste", 2], ["geste", 3], ["bonjour", 3]]);
    f.fermer();
  });

  it("accepte ?depuis= à la première ouverture", async () => {
    const f = await ouvrirFlux("alex", { depuis: 2 });
    const recus = await f.jusqua((r) => r.some((e) => e.event === "bonjour"));
    expect(recus.map((e) => e.id)).toEqual([3, 3]);
    f.fermer();
  });

  it("demande de recharger quand l'écart ne se comble pas", async () => {
    const f = await ouvrirFlux("alex", { lastEventId: 99 });
    const recus = await f.jusqua((r) => r.some((e) => e.event === "bonjour"));
    expect(recus[0]).toMatchObject({ event: "recharger", data: { version: 3 } });
    f.fermer();
  });

  it("bat régulièrement et quitte le registre à la fermeture", async () => {
    const f = await ouvrirFlux("lou");
    await f.jusqua((r) => r.some((e) => e.event === "bonjour"));
    expect(app.registre.compter("fives")).toBe(1);
    await new Promise((r) => setTimeout(r, 450));
    expect(f.pings()).toBeGreaterThanOrEqual(1);
    f.fermer();
    await new Promise((r) => setTimeout(r, 100));
    expect(app.registre.compter("fives")).toBe(0);
  });

  it("refuse plus de 10 flux ouverts par une même personne", async () => {
    const ouverts = [];
    for (let i = 0; i < 10; i++) { const f = await ouvrirFlux("sam"); await f.jusqua((r) => r.some((e) => e.event === "bonjour")); ouverts.push(f); }
    const r = await fetch(`${adresse}/api/flux`, { headers: { "remote-user": "sam" } });
    expect(r.status).toBe(429);
    ouverts.forEach((f) => f.fermer());
  });

  it("refuse un flux sans identité", async () => {
    const r = await fetch(`${adresse}/api/flux`);
    expect(r.status).toBe(401);
  });
});
