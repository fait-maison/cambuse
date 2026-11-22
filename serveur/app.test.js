import { describe, it, expect } from "vitest";
import { construireApp } from "./app.js";

describe("serveur", () => {
  it("répond à la sonde de vivacité", async () => {
    const app = await construireApp();
    const r = await app.inject("/api/sante");
    expect(r.statusCode).toBe(200);
    expect(r.json()).toEqual({ ok: true });
  });
});
