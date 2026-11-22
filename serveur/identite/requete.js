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

  app.addHook("onRequest", async (request, reply) => {
    const chemin = request.url.split("?")[0];
    if (!chemin.startsWith("/api/") || LIBRES.has(chemin)) return;
    const entete = request.headers["remote-user"];
    const identifiant = (Array.isArray(entete) ? entete[0] : entete)?.trim() || devUser;
    if (!identifiant) return reply.code(401).send({ erreur: "non-authentifie" });
    const p = annuaire.personne(identifiant);
    if (!p) return reply.code(403).send({ erreur: "aucun-foyer", deconnexion });
    request.personne = { identifiant: p.identifiant, prenom: p.prenom };
    request.foyer = p.foyer;
  });

  app.get("/api/moi", async (request) => ({
    personne: request.personne,
    foyer: { id: request.foyer, personnes: annuaire.personnesDuFoyer(request.foyer) },
    deconnexion,
  }));
}
