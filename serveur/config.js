/* La configuration du serveur, lue une fois dans l'environnement (specs/api.md). */
import { fileURLToPath } from "node:url";

const racine = (chemin) => fileURLToPath(new URL(`../${chemin}`, import.meta.url));

export function lireConfig(env = process.env) {
  const production = env.NODE_ENV === "production";
  return {
    production,
    port: Number(env.PORT ?? (production ? 8080 : 3000)),
    hote: env.CAMBUSE_HOTE ?? (production ? "0.0.0.0" : "127.0.0.1"),
    base: env.CAMBUSE_BASE ?? (production ? undefined : "postgres://cambuse:cambuse@localhost:5432/cambuse"),
    foyers: env.CAMBUSE_FOYERS ?? (production ? "/config/foyers.yaml" : racine("foyers.dev.yaml")),
    deconnexion: env.CAMBUSE_DECONNEXION_URL || null,
    /* La bibliothèque de départ exportée (npm run exporter-depart), hors du dépôt ; sinon depart/origine.json */
    depart: env.CAMBUSE_DEPART || null,
    /* Tient lieu de l'en-tête Remote-User, hors production seulement (specs/identite.md) */
    devUser: production ? null : env.CAMBUSE_DEV_USER || null,
    devUserIgnore: production && !!env.CAMBUSE_DEV_USER,
    dist: env.CAMBUSE_DIST ?? racine("dist"),
  };
}
