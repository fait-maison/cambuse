/* Les migrations : des fichiers SQL numérotés (NNN-nom.sql), appliqués dans l'ordre au
   démarrage, chacun dans sa transaction, sous un verrou consultatif (deux serveurs qui
   démarrent ensemble ne migrent jamais en même temps). Une migration livrée ne change plus. */
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const DOSSIER = fileURLToPath(new URL("./migrations/", import.meta.url));
const VERROU = 7456281;

export function lireMigrations(dossier = DOSSIER) {
  return readdirSync(dossier)
    .filter((f) => /^\d{3}-.+\.sql$/.test(f))
    .sort()
    .map((f) => ({ numero: Number(f.slice(0, 3)), nom: f.slice(4, -4), sql: readFileSync(dossier + f, "utf8") }));
}

/** Applique les migrations manquantes ; rend les numéros appliqués. */
export async function migrer(pool, migrations = lireMigrations()) {
  const client = await pool.connect();
  const appliquees = [];
  try {
    await client.query("SELECT pg_advisory_lock($1)", [VERROU]);
    await client.query("CREATE TABLE IF NOT EXISTS migration (numero integer PRIMARY KEY, nom text NOT NULL, appliquee_le timestamptz NOT NULL DEFAULT now())");
    const { rows } = await client.query("SELECT numero FROM migration");
    const faites = new Set(rows.map((r) => r.numero));
    for (const m of migrations) {
      if (faites.has(m.numero)) continue;
      try {
        await client.query("BEGIN");
        await client.query(m.sql);
        await client.query("INSERT INTO migration (numero, nom) VALUES ($1, $2)", [m.numero, m.nom]);
        await client.query("COMMIT");
        appliquees.push(m.numero);
      } catch (erreur) {
        await client.query("ROLLBACK");
        erreur.message = `Migration ${m.numero}-${m.nom} : ${erreur.message}`;
        throw erreur;
      }
    }
  } finally {
    await client.query("SELECT pg_advisory_unlock($1)", [VERROU]).catch(() => {});
    client.release();
  }
  return appliquees;
}
