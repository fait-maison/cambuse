/* Une base jetable pour les tests : un schéma par fichier de test, migré, supprimé à la fin.
   Les fichiers tournent en parallèle sans se gêner. Base locale : npm run base (compose.yaml). */
import pg from "pg";
import { randomUUID } from "node:crypto";
import { ouvrir } from "./index.js";

export const ADRESSE_TEST = process.env.CAMBUSE_BASE ?? "postgres://cambuse:cambuse@localhost:5432/cambuse";

export async function baseDeTest() {
  const schema = `test_${randomUUID().replace(/-/g, "").slice(0, 16)}`;
  const admin = new pg.Client({ connectionString: ADRESSE_TEST });
  await admin.connect();
  await admin.query(`CREATE SCHEMA ${schema}`);
  await admin.end();
  const db = await ouvrir(ADRESSE_TEST, { schema, attente: 5000 });
  return {
    db,
    schema,
    async detruire() {
      await db.fermer();
      const c = new pg.Client({ connectionString: ADRESSE_TEST });
      await c.connect();
      await c.query(`DROP SCHEMA ${schema} CASCADE`);
      await c.end();
    },
  };
}
