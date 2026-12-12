/* ==========================================================================
   Le flux SSE entre appareils (specs/synchro.md, ADR 0005).
   Un registre en mémoire : foyer → connexions ouvertes. Une seule réplique
   du serveur : le registre suffit (plusieurs demanderaient LISTEN/NOTIFY).

   À l'ouverture : la connexion entre au registre (les gestes qui arrivent
   attendent), les gestes manqués sont rejoués depuis le journal, puis ceux
   qui attendaient, puis « bonjour ». Rattrapage par Last-Event-ID (renvoyé
   par EventSource à la reconnexion) ou ?depuis= (première ouverture, juste
   après GET /api/etat).
   ========================================================================== */

const BATTEMENT = 25000;
/* Au plus tant de flux ouverts par personne (onglets, appareils) : au-delà, 429 (audit de sécurité). */
export const FLUX_PAR_PERSONNE = 10;

export function creerRegistre() {
  const parFoyer = new Map();
  return {
    ajouter(foyer, c) { if (!parFoyer.has(foyer)) parFoyer.set(foyer, new Set()); parFoyer.get(foyer).add(c); },
    /** Le nombre de flux ouverts par une personne. */
    deLaPersonne(personne) { let n = 0; for (const s of parFoyer.values()) for (const c of s) if (c.personne === personne) n++; return n; },
    retirer(foyer, c) { parFoyer.get(foyer)?.delete(c); if (!parFoyer.get(foyer)?.size) parFoyer.delete(foyer); },
    /** Écrit l'événement d'un geste sur chaque connexion du foyer, celle qui l'a fait comprise. */
    diffuser(foyer, evenement) { for (const c of parFoyer.get(foyer) ?? []) c.recevoir(evenement); },
    compter(foyer) { return parFoyer.get(foyer)?.size ?? 0; },
  };
}

const bloc = ({ id, event, data }) => `${id !== undefined ? `id: ${id}\n` : ""}event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
const lireVersion = (v) => (v !== undefined && v !== "" && /^\d+$/.test(String(v)) ? Number(v) : null);

/**
 * @param {import("fastify").FastifyInstance} app
 * @param {{ db: object, registre: ReturnType<typeof creerRegistre>, battement?: number }} options
 */
export function brancherFlux(app, { db, registre, battement = BATTEMENT }) {
  app.get("/api/flux", async (request, reply) => {
    const foyer = request.foyer;
    if (registre.deLaPersonne(request.personne.identifiant) >= FLUX_PAR_PERSONNE) return reply.code(429).send({ erreur: "trop-de-flux" });
    const depuis = lireVersion(request.headers["last-event-id"]) ?? lireVersion(request.query?.depuis);

    reply.hijack();
    const res = reply.raw;
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    res.write("retry: 3000\n\n");

    let ouvert = true, pret = false, derniere = depuis ?? -1;
    const enAttente = [];
    const ecrire = (texte) => { if (ouvert) res.write(texte); };
    const envoyer = (ev) => {
      if (ev.version <= derniere) return;
      derniere = ev.version;
      ecrire(bloc({ id: ev.version, event: "geste", data: ev }));
    };
    const connexion = { personne: request.personne.identifiant, recevoir: (ev) => (pret ? envoyer(ev) : enAttente.push(ev)) };
    registre.ajouter(foyer, connexion);

    const battre = setInterval(() => ecrire(": ping\n\n"), battement);
    const fermer = () => {
      if (!ouvert) return;
      ouvert = false;
      clearInterval(battre);
      registre.retirer(foyer, connexion);
    };
    request.raw.on("close", fermer);
    res.on("error", fermer);

    try {
      const version = await db.version(foyer);
      if (depuis !== null) {
        const manques = await db.gestesDepuis(foyer, depuis);
        if (manques === null) {
          /* Le journal ne comble pas l'écart : le client relit l'état. */
          ecrire(bloc({ event: "recharger", data: { version } }));
          derniere = version;
        } else manques.forEach(envoyer);
      } else derniere = version;
      pret = true;
      enAttente.splice(0).forEach(envoyer);
      ecrire(bloc({ id: derniere, event: "bonjour", data: { version: derniere } }));
    } catch (erreur) {
      request.log.error({ err: erreur }, "flux : rattrapage impossible");
      ecrire(bloc({ event: "recharger", data: {} }));
      fermer();
      res.end();
    }
  });
}
