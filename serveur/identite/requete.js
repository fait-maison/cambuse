/* ==========================================================================
   L'identité de chaque requête /api (specs/identite.md).

   Confiance dans Remote-User : le serveur n'est joignable que par Traefik
   (NetworkPolicy), et Traefik efface tout Remote-User venu du navigateur
   avant de déléguer l'authentification à Authelia, qui pose le sien
   (specs/deploiement.md). Ne jamais exposer ce serveur sans ce chemin.
   ========================================================================== */

const LIBRES = new Set(["/api/sante", "/api/pret"]);

/**
 * @param {import("fastify").FastifyInstance} app
 * @param {{ annuaire: ReturnType<import("./foyers.js").annuaire>, devUser?: string|null, deconnexion?: string|null }} options
 */
export function brancherIdentite(app, { annuaire, devUser = null, deconnexion = null }) {
  app.decorateRequest("personne", null);
  app.decorateRequest("foyer", null);

  /* La route reconnue décide, pas l'adresse brute : le routeur décode l'adresse (« /%61pi/etat »
     mène à /api/etat), une comparaison sur l'adresse brute laissait passer sans identité
     (audit de sécurité). Une route /api inconnue répond 404 sans rien lire. */
  const protegee = (request) => {
    const route = request.routeOptions?.url;
    return typeof route === "string" && route.startsWith("/api/") && !LIBRES.has(route);
  };

  app.addHook("onRequest", async (request, reply) => {
    if (!protegee(request)) return;
    const entete = request.headers["remote-user"];
    const identifiant = (Array.isArray(entete) ? entete[0] : entete)?.trim() || devUser;
    if (!identifiant) return reply.code(401).send({ erreur: "non-authentifie" });
    const p = annuaire.personne(identifiant);
    if (!p) return reply.code(403).send({ erreur: "aucun-foyer", deconnexion });
    request.personne = { identifiant: p.identifiant, prenom: p.prenom };
    request.foyer = p.foyer;
  });

  /* Second verrou, juste avant chaque route protégée : sans foyer établi, rien ne passe. */
  app.addHook("preHandler", async (request, reply) => {
    if (protegee(request) && (!request.foyer || !request.personne)) return reply.code(401).send({ erreur: "non-authentifie" });
  });

  app.get("/api/moi", async (request) => ({
    personne: request.personne,
    foyer: { id: request.foyer, personnes: annuaire.personnesDuFoyer(request.foyer) },
    deconnexion,
  }));
}
