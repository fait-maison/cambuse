/* ==========================================================================
   Formats : dates, mois, compteurs, casse et typographie française.
   Tous les textes suivent le Ton éditorial de DESIGN.md : des chiffres,
   quelques mots, jamais de phrase d'interpellation.
   Les dates s'écrivent "AAAA-MM-JJ" (jour local, sans heure).
   ========================================================================== */

const MOIS_COURTS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const MOIS_LONGS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];

/** "2026-11-12" → { a: 2026, m: 10, j: 12 } (mois de 0 à 11). Accepte aussi une Date. */
export function lireDate(d) {
  if (d instanceof Date) return { a: d.getFullYear(), m: d.getMonth(), j: d.getDate() };
  const [a, m, j] = String(d).split("-").map(Number);
  return { a, m: m - 1, j };
}

const jours = (d) => { const { a, m, j } = lireDate(d); return Math.round(Date.UTC(a, m, j) / 86400000); };

/** La date d'un tampon : « 12 nov. », avec l'année quand ce n'est pas l'année en cours : « 13 juil. 2025 ». */
export function dateCourte(date, aujourdhui = new Date()) {
  const d = lireDate(date), auj = lireDate(aujourdhui);
  return `${d.j} ${MOIS_COURTS[d.m]}${d.a !== auj.a ? ` ${d.a}` : ""}`;
}

/** La ligne pâle d'une fiche rangée : « Cuisinée le 12 nov. », « Jamais cuisinée »,
    et, avec le tri par dernière fois cuisinée, « Pas cuisinée depuis 9 semaines »
    (à partir de deux semaines, et jamais pour une recette au menu). */
export function derniereFois(date, { aujourdhui = new Date(), tri = false, auMenu = false } = {}) {
  if (!date) return "Jamais cuisinée";
  const semaines = Math.floor((jours(aujourdhui) - jours(date)) / 7);
  if (tri && !auMenu && semaines >= 2) return `Pas cuisinée depuis ${semaines} semaines`;
  return `Cuisinée le ${dateCourte(date, aujourdhui)}`;
}

/** L'onglet d'un mois de l'historique : « Novembre », « Décembre 2025 ». */
export function moisHistorique(date, aujourdhui = new Date()) {
  const d = lireDate(date), auj = lireDate(aujourdhui);
  return `${MOIS_LONGS[d.m]}${d.a !== auj.a ? ` ${d.a}` : ""}`;
}

/** « Enlever le tampon du 19 nov. » */
export const enleverTampon = (date, aujourdhui) => `Enlever le tampon du ${dateCourte(date, aujourdhui)}`;

/* ---------- Compteurs : chiffres tabulaires, pas de phrase ---------- */

/** « 4 sur 45 » */
export const surTotal = (n, total) => `${n} sur ${total}`;

/** « 4 à cuisiner », « Rien à cuisiner » */
export const aCuisiner = (n) => (n === 0 ? "Rien à cuisiner" : `${n} à cuisiner`);

/** « 26 recettes », « 1 recette », « Aucune recette » */
export const nombreRecettes = (n) => (n === 0 ? "Aucune recette" : `${n} recette${n > 1 ? "s" : ""}`);

/** « 58 plats cuisinés », « 1 plat cuisiné », « Aucun plat cuisiné » */
export const platsCuisines = (n) => (n === 0 ? "Aucun plat cuisiné" : `${n} plat${n > 1 ? "s" : ""} cuisiné${n > 1 ? "s" : ""}`);

/** « 14 produits », « 1 produit » */
export const nombreProduits = (n) => `${n} produit${n > 1 ? "s" : ""}`;

/** « 2 basiques ajoutés. », « 1 basique ajouté. » */
export const basiquesAjoutes = (n) => `${n} basique${n > 1 ? "s" : ""} ajouté${n > 1 ? "s" : ""}.`;

/** La confirmation de « Retirer les articles pris » : la phrase et le bouton. */
export function retirerPris(pris, total) {
  const restent = total - pris;
  const part = pris === 1 ? "L'article pris quitte la liste." : `Les ${pris} articles pris quittent la liste.`;
  const reste = restent === 0 ? "La liste sera vide." : restent === 1 ? "L'autre reste." : `Les ${restent} autres restent.`;
  return { phrase: `${part} ${reste}`, action: pris === 1 ? "Retirer l'article" : `Retirer les ${pris} articles` };
}

/* ---------- Casse : noms de recettes et ingrédients en minuscules ---------- */

/** Mise en forme à l'enregistrement : espaces réduits, minuscules (noms propres compris). */
export const minuscules = (texte) => String(texte).trim().replace(/\s+/g, " ").toLocaleLowerCase("fr-FR");

/** La saisie des ingrédients : un par ligne, ou séparés par des virgules ;
    lignes vides ignorées, doublons fusionnés, ordre de la saisie gardé. */
export function decouperIngredients(texte) {
  const vus = new Set();
  return String(texte)
    .split(/[\n,;]+/)
    .map(minuscules)
    .filter((x) => x && !vus.has(x) && vus.add(x));
}

/* ---------- Typographie française ---------- */

const FINE = " "; /* espace fine insécable */
const INSECABLE = " ";

/** Espaces insécables : avant ; ! ? » (fine) et : (insécable), après « (fine).
    Et une coupure possible, invisible, après une barre entre deux lettres (« Naturalia/Biocoop »). */
export function typo(texte) {
  return String(texte)
    .replace(/(\p{L})\/(?=\p{L})/gu, "$1/\u200B")
    .replace(/«\s*/g, `«${FINE}`)
    .replace(/\s*»/g, `${FINE}»`)
    .replace(/\s+([;!?])/g, `${FINE}$1`)
    .replace(/\s+:/g, `${INSECABLE}:`);
}
