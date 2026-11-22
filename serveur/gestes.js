/* ==========================================================================
   Une route par geste : POST /api/gestes/:nom (specs/api.md, ADR 0003).
   Le corps { id, ...params } est validé par le schéma tiré de regles ; le
   serveur applique le geste avec son contexte (jour de Paris, personne de
   la requête) et fait foi, puis le diffuse aux appareils du foyer.
   ========================================================================== */
import { GESTES, schemaParams } from "../regles/index.js";

const UUID = "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$";
const PARIS = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" });

/** Le jour de Paris, AAAA-MM-JJ. */
export const jourDeParis = (date = new Date()) => PARIS.format(date);

export function brancherGestes(app, { db, registre, maintenant = () => new Date() }) {
  for (const nom of Object.keys(GESTES)) {
    const params = schemaParams(nom);
    const body = { ...params, properties: { id: { type: "string", pattern: UUID }, ...params.properties }, required: ["id", ...params.required] };

    app.post(`/api/gestes/${nom}`, { schema: { body } }, async (request, reply) => {
      const { id, ...p } = request.body;
      const contexte = { jour: jourDeParis(maintenant()), personne: request.personne.identifiant };
      const r = await db.appliquerGeste(request.foyer, { id, nom, params: p }, contexte);
      if (r.evenement) registre.diffuser(request.foyer, r.evenement);
      /* Le contexte du serveur (jour, personne) permet au client de confirmer sans attendre le flux. */
      if (r.resultat.ok) return { version: r.version, resultat: r.resultat, contexte: r.evenement?.contexte ?? r.contexte };
      const code = r.resultat.erreur === "introuvable" ? 404 : 400;
      return reply.code(code).send({ erreur: r.resultat.erreur, version: r.version });
    });
  }

  app.post("/api/gestes/:nom", async (request, reply) => reply.code(404).send({ erreur: "geste-inconnu" }));
}
