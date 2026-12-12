#!/usr/bin/env node
/* ==========================================================================
   npm run exporter-depart [-- --foyer wazemmes] : exporte la bibliothèque d'un
   foyer de la base locale (recettes, enseignes et ce qu'on y achète, basiques,
   garde-manger sec et frais), pour la semer en production. Ni menu, ni liste,
   ni plats cuisinés : les essais restent en local.

   Écrit dans exports/ (ignoré par git et par l'image Docker) :
   - depart.json          la bibliothèque (CAMBUSE_DEPART en production) ;
   - depart.values.yaml   la même, sous la clé « depart », à coller dans les
                          values chiffrées du homelab (deploiement/mise-en-ligne-nas.md).
   ========================================================================== */
import { mkdirSync, writeFileSync } from "node:fs";
import pg from "pg";
import { chargerEtat } from "../serveur/donnees/difference.js";
import { exporterDepart, verifierDepart } from "../serveur/donnees/depart.js";

const args = process.argv.slice(2);
const option = (nom, defaut) => { const i = args.indexOf(`--${nom}`); return i >= 0 ? args[i + 1] : defaut; };
const foyer = option("foyer", "wazemmes");
const adresse = process.env.CAMBUSE_BASE ?? "postgres://cambuse:cambuse@localhost:5432/cambuse";
const dossier = new URL("../exports/", import.meta.url);

const DATE = 1082;
const client = new pg.Client({ connectionString: adresse, types: { getTypeParser: (oid, f) => (oid === DATE ? (v) => v : pg.types.getTypeParser(oid, f)) } });
await client.connect();
const existe = await client.query("SELECT 1 FROM foyer WHERE id = $1", [foyer]);
if (!existe.rows.length) { console.error(`Aucun foyer « ${foyer} » dans la base locale.`); process.exit(1); }
const etat = await chargerEtat(client, foyer);
await client.end();

const depart = verifierDepart(exporterDepart(etat), "export");
mkdirSync(dossier, { recursive: true });
writeFileSync(new URL("depart.json", dossier), `${JSON.stringify(depart, null, 1)}\n`);
/* JSON est du YAML : la bibliothèque se colle telle quelle sous la clé « depart » des values */
writeFileSync(new URL("depart.values.yaml", dossier), `# Bibliothèque de départ du foyer « ${foyer} » (npm run exporter-depart). Ne pas commiter en clair.\ndepart: ${JSON.stringify(depart)}\n`);

const produits = depart.enseignes.reduce((n, x) => n + x.produits.length, 0);
console.log(`Foyer « ${foyer} » exporté dans exports/ :
  ${depart.recettes.length} recettes, ${depart.enseignes.length} enseignes (${produits} produits rattachés),
  ${depart.basiques.length} basiques, ${depart.garde.length} au garde-manger (${depart.garde.filter((g) => g.rayon === "frais").length} au frais).
  Laissés en local : le menu (${etat.menu.length}), la liste (${etat.articles.length} articles), les plats cuisinés (${etat.cuisines.length}).`);
