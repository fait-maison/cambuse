/* ==========================================================================
   foyers.yaml : qui appartient à quel foyer (specs/identite.md, ADR 0004).
   Authelia authentifie ; ce fichier rattache chaque personne (son Remote-User)
   à un seul foyer. Un fichier invalide arrête le démarrage, ligne fautive à l'appui.
   ========================================================================== */
import { readFileSync } from "node:fs";
import { parseDocument, LineCounter } from "yaml";

const ID_FOYER = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ID_PERSONNE = /^[^\s]{1,120}$/;

export class FoyersInvalides extends Error {}

/** Lit et valide le texte d'un foyers.yaml ; rend [{ id, depart?, personnes: [{ identifiant, prenom }] }]. */
export function analyserFoyers(texte, source = "foyers.yaml") {
  const lignes = new LineCounter();
  const doc = parseDocument(texte, { lineCounter: lignes });
  const ligne = (chemin) => {
    const noeud = doc.getIn(chemin, true);
    const pos = noeud?.range ? lignes.linePos(noeud.range[0]) : null;
    return pos ? `${source}, ligne ${pos.line}` : source;
  };
  const refuser = (chemin, message) => { throw new FoyersInvalides(`${ligne(chemin)} : ${message}`); };
  if (doc.errors.length) throw new FoyersInvalides(`${source} : ${doc.errors[0].message}`);

  const brut = doc.toJS();
  if (!brut || !Array.isArray(brut.foyers)) refuser([], "la liste « foyers » manque.");
  const vusFoyers = new Set(), vuesPersonnes = new Map();
  return brut.foyers.map((f, i) => {
    if (!f || typeof f !== "object") refuser(["foyers", i], "un foyer doit avoir un id et des personnes.");
    const id = String(f.id ?? "");
    if (!ID_FOYER.test(id)) refuser(["foyers", i, "id"], `identifiant de foyer « ${id} » mal formé (minuscules, chiffres et tirets).`);
    if (vusFoyers.has(id)) refuser(["foyers", i, "id"], `le foyer « ${id} » est déclaré deux fois.`);
    vusFoyers.add(id);
    if (f.depart !== undefined && f.depart !== "origine") refuser(["foyers", i, "depart"], "« depart » ne peut valoir que « origine ».");
    if (!Array.isArray(f.personnes) || !f.personnes.length) refuser(["foyers", i], `le foyer « ${id} » n'a aucune personne.`);
    const personnes = f.personnes.map((p, j) => {
      const identifiant = String(p?.identifiant ?? "");
      const prenom = String(p?.prenom ?? "").trim();
      if (!ID_PERSONNE.test(identifiant)) refuser(["foyers", i, "personnes", j], `identifiant « ${identifiant} » mal formé (le nom d'utilisateur Authelia, sans espace).`);
      if (!prenom) refuser(["foyers", i, "personnes", j], `la personne « ${identifiant} » n'a pas de prénom.`);
      if (vuesPersonnes.has(identifiant)) refuser(["foyers", i, "personnes", j, "identifiant"], `« ${identifiant} » est déjà dans le foyer « ${vuesPersonnes.get(identifiant)} » : une personne n'appartient qu'à un foyer.`);
      vuesPersonnes.set(identifiant, id);
      return { identifiant, prenom };
    });
    return { id, ...(f.depart ? { depart: f.depart } : {}), personnes };
  });
}

export function lireFoyers(chemin) {
  let texte;
  try { texte = readFileSync(chemin, "utf8"); } catch (e) { throw new FoyersInvalides(`${chemin} : fichier illisible (${e.code ?? e.message}).`); }
  return analyserFoyers(texte, chemin);
}

/** L'annuaire en mémoire : identifiant → { identifiant, prenom, foyer }, et les personnes de chaque foyer, dans l'ordre du fichier. */
export function annuaire(foyers) {
  const personnes = new Map(), parFoyer = new Map();
  for (const f of foyers) {
    parFoyer.set(f.id, f.personnes.map((p) => ({ identifiant: p.identifiant, prenom: p.prenom })));
    for (const p of f.personnes) personnes.set(p.identifiant, { identifiant: p.identifiant, prenom: p.prenom, foyer: f.id });
  }
  return { personne: (id) => personnes.get(id) ?? null, personnesDuFoyer: (id) => parFoyer.get(id) ?? [] };
}
