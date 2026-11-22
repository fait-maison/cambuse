/* Démarrage du serveur : configuration, routes, écoute. */
import { lireConfig } from "./config.js";
import { construireApp } from "./app.js";

const config = lireConfig();
const app = await construireApp({ journal: true });
await app.listen({ port: config.port, host: config.hote });
