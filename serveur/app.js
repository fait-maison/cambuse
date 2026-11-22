/* L'instance Fastify, construite sans écouter : les tests l'utilisent avec inject(). */
import Fastify from "fastify";

export async function construireApp({ journal = false } = {}) {
  const app = Fastify({ logger: journal });
  app.get("/api/sante", async () => ({ ok: true }));
  return app;
}
