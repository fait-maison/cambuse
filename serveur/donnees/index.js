/* ==========================================================================
   Le stockage PostgreSQL (specs/donnees.md, ADR 0001).
   Un geste s'applique dans une transaction qui verrouille la ligne de son
   foyer : les gestes d'un même foyer passent l'un après l'autre, chacun sur
   l'état laissé par le précédent, et les versions du journal se suivent.
   ========================================================================== */
import pg from "pg";
import { appliquer } from "../../regles/index.js";
import { migrer } from "./migrations.js";
import { chargerEtat, ecrireDifference, ConflitFoyer } from "./difference.js";
import { semer, estVide } from "./depart.js";

/* Une date (AAAA-MM-JJ, jour de Paris) reste une chaîne : pas de conversion en Date, pas de décalage de fuseau. */
const DATE = 1082;
const types = { getTypeParser: (oid, format) => (oid === DATE ? (v) => v : pg.types.getTypeParser(oid, format)) };

const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Ouvre la base : attend qu'elle réponde, applique les migrations.
 * @param {string} adresse        postgres://…
 * @param {object} [options]
 * @param {string} [options.schema]      schéma de travail (tests : un schéma jetable par fichier)
 * @param {number} [options.attente]     ms d'attente de la base au démarrage (60 s par défaut)
 * @param {object} [options.journal]     un journal (pino) pour les nouveaux essais
 */
export async function ouvrir(adresse, { schema, attente = 60000, journal } = {}) {
  if (!adresse) throw new Error("CAMBUSE_BASE manque : l'adresse de la base PostgreSQL (postgres://…).");
  /* Des délais : une connexion qui ne vient pas, une requête qui traîne ne bloquent pas tout le monde
     (audit de sécurité). */
  const options = ["-c statement_timeout=10000", ...(schema ? [`-c search_path=${schema}`] : [])].join(" ");
  const pool = new pg.Pool({ connectionString: adresse, max: 5, connectionTimeoutMillis: 5000, types, options });
  pool.on("error", (e) => journal?.error({ err: e }, "connexion à la base perdue"));

  const fin = Date.now() + attente;
  for (;;) {
    try { await pool.query("SELECT 1"); break; } catch (erreur) {
      if (Date.now() > fin) { await pool.end(); throw erreur; }
      journal?.warn(`la base ne répond pas encore (${erreur.code ?? erreur.message}), nouvel essai dans 2 s`);
      await attendre(2000);
    }
  }
  await migrer(pool);

  /** Exécute fn(client) dans une transaction ; annule si fn lève ou rend { annuler: true }. */
  async function transaction(fn) {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const r = await fn(client);
      await client.query(r?.annuler ? "ROLLBACK" : "COMMIT");
      return r;
    } catch (erreur) {
      await client.query("ROLLBACK").catch(() => {});
      throw erreur;
    } finally {
      client.release();
    }
  }

  return {
    pool,

    /** L'état d'un foyer et sa version. */
    async chargerFoyer(foyer) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY");
        const { rows } = await client.query("SELECT version FROM foyer WHERE id = $1", [foyer]);
        if (!rows.length) { await client.query("ROLLBACK"); return null; }
        const etat = await chargerEtat(client, foyer);
        await client.query("COMMIT");
        return { version: rows[0].version, etat };
      } finally {
        client.release();
      }
    },

    /**
     * Applique un geste au foyer. Rend { version, resultat, evenement? } ; evenement (à diffuser)
     * seulement quand le geste a changé quelque chose. Un geste déjà inscrit (même id) rend sa
     * réponse d'origine sans être rejoué.
     */
    async appliquerGeste(foyer, geste, contexte) {
      return transaction(async (client) => {
        const f = await client.query("SELECT version FROM foyer WHERE id = $1 FOR UPDATE", [foyer]);
        if (!f.rows.length) throw new Error(`Foyer inconnu : ${foyer}`);
        const version = f.rows[0].version;
        const deja = await client.query("SELECT foyer, version, resultat, personne, jour FROM geste WHERE id = $1", [geste.id]);
        if (deja.rows.length) {
          const d = deja.rows[0];
          if (d.foyer !== foyer) return { annuler: true, version, resultat: { ok: false, erreur: "invalide" } };
          /* La réponse d'origine : sa version et son contexte, rien n'est rejoué. */
          return { annuler: true, version: d.version, resultat: d.resultat, contexte: { jour: d.jour, personne: d.personne }, rejoue: true };
        }
        const avant = await chargerEtat(client, foyer);
        const { etat: apres, resultat } = appliquer(avant, geste, contexte);
        if (!resultat.ok) return { annuler: true, version, resultat };
        try {
          await client.query("SAVEPOINT ecriture");
          await ecrireDifference(client, foyer, avant, apres);
        } catch (erreur) {
          /* Un identifiant qui désigne une ligne d'un autre foyer : refusé, sans rien écrire */
          if (!(erreur instanceof ConflitFoyer)) throw erreur;
          await client.query("ROLLBACK TO SAVEPOINT ecriture");
          return { annuler: true, version, resultat: { ok: false, erreur: "invalide" } };
        }
        const nouvelle = version + 1;
        await client.query("UPDATE foyer SET version = $2 WHERE id = $1", [foyer, nouvelle]);
        await client.query(
          "INSERT INTO geste (id, foyer, version, nom, params, personne, jour, resultat) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
          [geste.id, foyer, nouvelle, geste.nom, JSON.stringify(geste.params ?? {}), contexte.personne ?? null, contexte.jour, JSON.stringify(resultat)],
        );
        const evenement = { version: nouvelle, id: geste.id, nom: geste.nom, params: geste.params ?? {}, contexte: { jour: contexte.jour, personne: contexte.personne ?? null } };
        return { version: nouvelle, resultat, evenement };
      }).then(({ annuler, ...r }) => r);
    },

    /** Les gestes du foyer après cette version, dans l'ordre ; null si le journal ne permet pas de combler l'écart. */
    async gestesDepuis(foyer, version) {
      const f = await pool.query("SELECT version FROM foyer WHERE id = $1", [foyer]);
      if (!f.rows.length) return null;
      const courante = f.rows[0].version;
      if (!Number.isInteger(version) || version < 0 || version > courante) return null;
      const { rows } = await pool.query(
        "SELECT version, id, nom, params, personne, jour FROM geste WHERE foyer = $1 AND version > $2 ORDER BY version",
        [foyer, version],
      );
      if (rows.length !== courante - version) return null;
      return rows.map((g) => ({ version: g.version, id: g.id, nom: g.nom, params: g.params, contexte: { jour: g.jour, personne: g.personne } }));
    },

    /**
     * Accorde la base avec foyers.yaml (specs/identite.md) : crée les foyers absents, sème le foyer
     * d'origine s'il est vide (avec `depart`, la bibliothèque exportée ; sinon les recettes du dépôt),
     * ajoute ou met à jour les personnes, désactive celles qui n'y sont plus.
     */
    async accorderFoyers(foyers, { depart } = {}) {
      return transaction(async (client) => {
        const semes = [];
        for (const f of foyers) {
          await client.query("INSERT INTO foyer (id, depart) VALUES ($1, $2) ON CONFLICT (id) DO UPDATE SET depart = EXCLUDED.depart", [f.id, f.depart ?? null]);
          for (const p of f.personnes) {
            await client.query(
              "INSERT INTO personne (identifiant, foyer, prenom, actif) VALUES ($1, $2, $3, true) ON CONFLICT (identifiant) DO UPDATE SET foyer = EXCLUDED.foyer, prenom = EXCLUDED.prenom, actif = true",
              [p.identifiant, f.id, p.prenom],
            );
          }
          if (f.depart === "origine" && (await estVide(client, f.id))) { await semer(client, f.id, depart ?? undefined); semes.push(f.id); }
        }
        const presents = foyers.flatMap((f) => f.personnes.map((p) => p.identifiant));
        await client.query("UPDATE personne SET actif = false WHERE NOT (identifiant = ANY($1::text[]))", [presents]);
        return { semes };
      });
    },

    /** La personne active et son foyer, ou null. */
    async personne(identifiant) {
      const { rows } = await pool.query("SELECT identifiant, prenom, foyer FROM personne WHERE identifiant = $1 AND actif", [identifiant]);
      return rows[0] ?? null;
    },

    /** Les personnes actives d'un foyer, par prénom. */
    async personnesDuFoyer(foyer) {
      const { rows } = await pool.query("SELECT identifiant, prenom FROM personne WHERE foyer = $1 AND actif ORDER BY prenom", [foyer]);
      return rows;
    },

    /** La version d'un foyer, sans charger son état (le flux SSE). Null si le foyer n'existe pas. */
    async version(foyer) {
      const { rows } = await pool.query("SELECT version FROM foyer WHERE id = $1", [foyer]);
      return rows[0]?.version ?? null;
    },

    /** La base répond (sonde de disponibilité). */
    async estPrete() {
      try { await pool.query("SELECT 1"); return true; } catch { return false; }
    },

    fermer: () => pool.end(),
  };
}
