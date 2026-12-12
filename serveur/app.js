/* ==========================================================================
   L'instance Fastify, construite sans écouter : les tests l'utilisent avec
   inject() (specs/api.md). Elle sert l'API, le flux SSE et le build.
   ========================================================================== */
import Fastify from "fastify";
import { existsSync } from "node:fs";
import { join } from "node:path";
import fastifyStatic from "@fastify/static";
import fastifyCompress from "@fastify/compress";
import { brancherIdentite } from "./identite/requete.js";
import { brancherGestes, jourDeParis } from "./gestes.js";
import { brancherFlux, creerRegistre } from "./synchro/flux.js";

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  /* Les encres des pastilles et des taches sont des attributs style (var(--couleur-…)) */
  "style-src-attr 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'self'",
].join("; ");

/**
 * @param {object} options
 * @param {object} options.db                 la base ouverte (serveur/donnees)
 * @param {object} options.annuaire           les personnes et leurs foyers (serveur/identite)
 * @param {string|null} [options.devUser]     tient lieu de Remote-User hors production
 * @param {string|null} [options.deconnexion] l'adresse de déconnexion d'Authelia
 * @param {string|null} [options.dist]        les fichiers du build ; absent : pas de fichiers servis
 * @param {object|boolean} [options.journal]  le journal Fastify (pino)
 * @param {() => Date} [options.maintenant]
 */
export async function construireApp({ db, annuaire, devUser = null, deconnexion = null, dist = null, journal = false, maintenant, battement, production = false } = {}) {
  /* Le proxy de confiance (Traefik) est dans le réseau du cluster : seules les adresses privées
     peuvent dire l'adresse du client (X-Forwarded-For), qui ne sert qu'aux journaux. */
  const app = Fastify({ logger: journal, trustProxy: ["10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "127.0.0.1"], bodyLimit: 64 * 1024, forceCloseConnections: true,
    /* Un paramètre en trop est refusé, pas retiré ; aucun type n'est converti. */
    ajv: { customOptions: { removeAdditional: false, coerceTypes: false } } });
  const registre = creerRegistre();
  app.decorate("registre", registre);

  /* Les gestes n'acceptent que du JSON : un autre site ne peut pas en envoyer sans CORS, et CORS n'est pas ouvert. */
  app.removeContentTypeParser("text/plain");

  app.addHook("onSend", async (request, reply, charge) => {
    reply.header("Content-Security-Policy", CSP);
    reply.header("X-Content-Type-Options", "nosniff");
    reply.header("Referrer-Policy", "same-origin");
    reply.header("X-Frame-Options", "DENY");
    reply.header("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
    reply.header("Cross-Origin-Opener-Policy", "same-origin");
    /* En production, l'application n'est servie qu'en HTTPS (Traefik) */
    if (production) reply.header("Strict-Transport-Security", "max-age=31536000");
    if (request.url.startsWith("/api/")) reply.header("Cache-Control", "no-store");
    return charge;
  });

  app.setErrorHandler((erreur, request, reply) => {
    if (erreur.validation) return reply.code(400).send({ erreur: "invalide" });
    if (erreur.statusCode === 415) return reply.code(415).send({ erreur: "json-attendu" });
    if (erreur.statusCode && erreur.statusCode < 500) return reply.code(erreur.statusCode).send({ erreur: "invalide" });
    request.log.error({ err: erreur, geste: request.body?.id }, "erreur interne");
    return reply.code(500).send({ erreur: "interne" });
  });

  app.get("/api/sante", async () => ({ ok: true }));
  app.get("/api/pret", async (request, reply) => ((await db.estPrete()) ? { ok: true } : reply.code(503).send({ erreur: "base" })));

  brancherIdentite(app, { annuaire, devUser, deconnexion });

  app.get("/api/etat", async (request) => {
    const { version, etat } = await db.chargerFoyer(request.foyer);
    return { version, jour: jourDeParis(maintenant?.()), etat };
  });

  brancherGestes(app, { db, registre, maintenant });
  brancherFlux(app, { db, registre, battement });

  const index = dist && existsSync(join(dist, "index.html"));
  if (index) {
    await app.register(fastifyCompress, { global: true, encodings: ["br", "gzip"] });
    await app.register(fastifyStatic, {
      root: dist,
      wildcard: false,
      index: false,
      /* Les fichiers hachés (assets/) se gardent un an ; le reste se revalide. */
      cacheControl: false,
      setHeaders: (reponse, chemin) => {
        reponse.header("Cache-Control", chemin.startsWith(join(dist, "assets")) ? "public, max-age=31536000, immutable" : "no-cache");
      },
    });
    /* Les fichiers du build un par un (wildcard: false) ; toute autre adresse de page rend index.html. */
  }

  app.setNotFoundHandler((request, reply) => {
    if (request.url.startsWith("/api/") || !index || !["GET", "HEAD"].includes(request.method)) {
      return reply.code(404).send({ erreur: "introuvable" });
    }
    return reply.header("Cache-Control", "no-cache").type("text/html; charset=utf-8").sendFile("index.html");
  });

  return app;
}
