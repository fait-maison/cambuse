/* La configuration du serveur, lue une fois dans l'environnement (specs/api.md). */
import { fileURLToPath } from "node:url";

const racine = (chemin) => fileURLToPath(new URL(`../${chemin}`, import.meta.url));

export function lireConfig(env = process.env) {
  const production = env.NODE_ENV === "production";
  return {
    production,
    port: Number(env.PORT ?? (production ? 8080 : 3000)),
    hote: env.VP_HOTE ?? (production ? "0.0.0.0" : "127.0.0.1"),
    base: env.VP_BASE ?? (production ? undefined : "postgres://veggie:veggie@localhost:5432/veggie"),
    foyers: env.VP_FOYERS ?? (production ? "/config/foyers.yaml" : racine("foyers.dev.yaml")),
    deconnexion: env.VP_DECONNEXION_URL || null,
    /* Tient lieu de l'en-tête Remote-User, hors production seulement (specs/identite.md) */
    devUser: production ? null : env.VP_DEV_USER || null,
    devUserIgnore: production && !!env.VP_DEV_USER,
    dist: env.VP_DIST ?? racine("dist"),
  };
}
