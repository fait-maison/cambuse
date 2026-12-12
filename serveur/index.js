/* Démarrage du serveur : configuration, foyers, base, routes, écoute (specs/api.md). */
import { lireConfig } from "./config.js";
import { construireApp } from "./app.js";
import { ouvrir } from "./donnees/index.js";
import { lireFoyers, annuaire, FoyersInvalides } from "./identite/foyers.js";

const config = lireConfig();

let foyers;
try {
  foyers = lireFoyers(config.foyers);
} catch (erreur) {
  if (erreur instanceof FoyersInvalides) {
    console.error(`Fichier des foyers invalide. ${erreur.message}`);
    process.exit(1);
  }
  throw erreur;
}

/* Un journal minimal, avant que Fastify ait le sien, pour l'attente de la base. */
const avant = { warn: (m) => console.warn(m), error: (o, m) => console.error(m, o?.err?.message ?? "") };
const db = await ouvrir(config.base, { journal: avant });
const { semes } = await db.accorderFoyers(foyers);

const app = await construireApp({
  db,
  annuaire: annuaire(foyers),
  devUser: config.devUser,
  deconnexion: config.deconnexion,
  dist: config.dist,
  journal: { level: process.env.CAMBUSE_JOURNAL ?? "info" },
});

if (config.devUserIgnore) app.log.warn("CAMBUSE_DEV_USER est ignoré en production.");
if (config.devUser) app.log.info(`Développement : les requêtes sans Remote-User sont celles de « ${config.devUser} ».`);
for (const f of semes) app.log.info(`Foyer « ${f} » semé avec les données de départ.`);
app.log.info(`${foyers.length} foyer(s), ${foyers.reduce((n, f) => n + f.personnes.length, 0)} personne(s).`);

await app.listen({ port: config.port, host: config.hote });

/* Arrêt propre : Kubernetes envoie SIGTERM avant de couper. Les flux SSE se ferment avec le serveur. */
for (const signal of ["SIGTERM", "SIGINT"]) {
  process.once(signal, async () => {
    app.log.info(`${signal} : arrêt.`);
    await app.close().catch(() => {});
    await db.fermer().catch(() => {});
    process.exit(0);
  });
}
