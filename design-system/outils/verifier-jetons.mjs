#!/usr/bin/env node
/* ==========================================================================
   Vérifie qu'aucune couleur, police ni taille n'est écrite hors des jetons.
   Usage : node design-system/outils/verifier-jetons.mjs   (code de sortie 1 en cas d'écart)

   Règles
   - Partout (styles, js, catalogue) : aucune couleur littérale (#hex, rgb(),
     hsl(), oklch()…, noms de couleur), aucune police nommée, aucune taille
     de texte, aucun interlettrage ni interligne hors var().
   - styles/ (base et composants) : aucune longueur ni durée littérale
     (px, rem, em, ms, s, deg…) hors des conditions @container et @media ;
     0 et les pourcentages restent permis. Aucun prefers-color-scheme.
   - js/ (le design system) : aucune longueur avec unité dans le HTML produit.
   - tokens.css : chaque rôle de couleur (--couleur-…) s'écrit avec light-dark().
   - app/src (l'application) : les règles « Partout », sans les longueurs.
   Le catalogue (catalogue/, index.html) peut poser ses propres longueurs de
   mise en page : ce n'est pas un composant.
   ========================================================================== */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..");
const ecarts = [];
const signaler = (fichier, ligne, regle, extrait) => ecarts.push({ fichier: relative(RACINE, fichier), ligne, regle, extrait: extrait.trim().slice(0, 110) });

function fichiers(dossier, exts) {
  let liste = [];
  let noms;
  try { noms = readdirSync(dossier); } catch { return liste; }
  for (const nom of noms) {
    const chemin = join(dossier, nom);
    if (statSync(chemin).isDirectory()) liste = liste.concat(fichiers(chemin, exts));
    else if (exts.includes(extname(nom))) liste.push(chemin);
  }
  return liste;
}

/* Remplace les commentaires par des espaces, en gardant les retours à la ligne (numéros de ligne justes). */
const blanc = (s) => s.replace(/[^\n]/g, " ");
const sansCommentairesCSS = (s) => s.replace(/\/\*[\s\S]*?\*\//g, blanc);
const sansCommentairesJS = (s) => sansCommentairesCSS(s).replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (m, avant) => avant + blanc(m.slice(avant.length)));

const ligneDe = (texte, index) => texte.slice(0, index).split("\n").length;

const COULEUR_LITTERALE = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/g;
const NOMS_COULEURS = /\b(?:white|black|red|blue|green|gray|grey|yellow|orange|pink|purple|silver|navy|maroon|olive|teal|aqua|fuchsia|lime|brown|beige|ivory)\b/;
const POLICES_NOMMEES = /Bricolage|Grotesque|Inter\b|Helvetica|Arial|Roboto|system-ui|sans-serif|serif\b|monospace/;
const LONGUEUR = /(?<![\w.-])-?\d*\.?\d+(?:px|rem|em|ex|ch|vh|vw|vmin|vmax|svh|dvh|ms|s|deg|turn|pt|cm|mm)\b/g;

function verifierDeclarations(fichier, css, { longueurs }) {
  /* Retire les conditions @container / @media / @supports avant d'examiner les valeurs */
  const sansConditions = css.replace(/@(container|media|supports)[^{]*\{/g, (m) => blanc(m.slice(0, -1)) + "{");
  const decl = /([a-z-]+)\s*:\s*([^;{}]+)/g;
  let m;
  while ((m = decl.exec(sansConditions))) {
    const [tout, prop, valeur] = m;
    const ligne = ligneDe(sansConditions, m.index);
    if (prop.startsWith("--")) continue; /* une propriété personnalisée locale (--_x) ne lit que des jetons */
    for (const c of valeur.matchAll(COULEUR_LITTERALE)) signaler(fichier, ligne, "couleur littérale", tout);
    if (NOMS_COULEURS.test(valeur) && !/^(content|grid-template-areas|animation|animation-name)$/.test(prop)) signaler(fichier, ligne, "couleur nommée", tout);
    if (prop === "font-family" && !/^\s*(var\(|inherit)/.test(valeur)) signaler(fichier, ligne, "police hors jeton", tout);
    if (prop === "font" && !/^\s*(var\(|inherit)/.test(valeur)) signaler(fichier, ligne, "police hors jeton", tout);
    if (/^(font-size|letter-spacing|line-height|font-weight|font-stretch)$/.test(prop) && !/^\s*(var\(|inherit|normal|0\s*$)/.test(valeur)) signaler(fichier, ligne, "typographie hors jeton", tout);
    if (longueurs) for (const l of valeur.matchAll(LONGUEUR)) { if (!/^-?0?\.?0+[a-z]+$/.test(l[0])) { signaler(fichier, ligne, "longueur ou durée hors jeton", tout); break; } }
  }
}

/* ---------- 1. tokens.css : chaque rôle de couleur avec light-dark() ---------- */
const tokens = join(RACINE, "styles", "tokens.css");
{
  const css = sansCommentairesCSS(readFileSync(tokens, "utf8"));
  for (const m of css.matchAll(/(--couleur-[a-z0-9-]+)\s*:\s*([^;]+);/g)) {
    if (!m[2].trim().startsWith("light-dark(")) signaler(tokens, ligneDe(css, m.index), "rôle de couleur sans light-dark()", m[0]);
  }
}

/* ---------- 2. Feuilles du design system ---------- */
for (const f of fichiers(join(RACINE, "styles"), [".css"])) {
  if (f === tokens) continue;
  const css = sansCommentairesCSS(readFileSync(f, "utf8"));
  if (/prefers-color-scheme/.test(css)) signaler(f, ligneDe(css, css.indexOf("prefers-color-scheme")), "prefers-color-scheme dans un composant", "prefers-color-scheme");
  verifierDeclarations(f, css, { longueurs: true });
}

/* ---------- 3. Scripts du design system ---------- */
for (const f of fichiers(join(RACINE, "js"), [".js"])) {
  const js = sansCommentairesJS(readFileSync(f, "utf8"));
  js.split("\n").forEach((l, i) => {
    if (COULEUR_LITTERALE.test(l)) signaler(f, i + 1, "couleur littérale", l);
    COULEUR_LITTERALE.lastIndex = 0;
    if (POLICES_NOMMEES.test(l)) signaler(f, i + 1, "police nommée", l);
    if (/(?<![\w.-])\d*\.?\d+(?:px|rem|em)\b/.test(l)) signaler(f, i + 1, "longueur hors jeton", l);
  });
}

/* ---------- 4. Catalogue : couleurs, polices et tailles de texte ---------- */
const catalogue = [join(RACINE, "index.html"), ...fichiers(join(RACINE, "catalogue"), [".css", ".js"])];
for (const f of catalogue) {
  let texte;
  try { texte = readFileSync(f, "utf8"); } catch { continue; }
  if (f.endsWith(".js")) {
    const js = sansCommentairesJS(texte);
    js.split("\n").forEach((l, i) => {
      if (COULEUR_LITTERALE.test(l)) signaler(f, i + 1, "couleur littérale", l);
      COULEUR_LITTERALE.lastIndex = 0;
      if (/font-(family|size)\s*:/.test(l) && !/font-(family|size)\s*:\s*var\(/.test(l)) signaler(f, i + 1, "typographie hors jeton", l);
    });
    continue;
  }
  /* CSS, et blocs <style> et attributs style="" de index.html */
  const css = f.endsWith(".html")
    ? [...texte.matchAll(/<style>([\s\S]*?)<\/style>|style="([^"]*)"/g)].map((m) => m[1] ?? `x{${m[2]}}`).join("\n")
    : texte;
  const propre = sansCommentairesCSS(css);
  if (/prefers-color-scheme/.test(propre)) signaler(f, 1, "prefers-color-scheme : passer par color-scheme et light-dark()", "prefers-color-scheme");
  verifierDeclarations(f, propre, { longueurs: false });
}

/* ---------- 5. L'application (app/src) : règles « Partout », sans les longueurs de mise en page ---------- */
for (const f of fichiers(join(RACINE, "..", "app", "src"), [".css", ".js", ".jsx"])) {
  const texte = readFileSync(f, "utf8");
  if (f.endsWith(".css")) {
    const css = sansCommentairesCSS(texte);
    if (/prefers-color-scheme/.test(css)) signaler(f, ligneDe(css, css.indexOf("prefers-color-scheme")), "prefers-color-scheme : passer par color-scheme et light-dark()", "prefers-color-scheme");
    verifierDeclarations(f, css, { longueurs: false });
    continue;
  }
  const js = sansCommentairesJS(texte);
  js.split("\n").forEach((l, i) => {
    if (COULEUR_LITTERALE.test(l)) signaler(f, i + 1, "couleur littérale", l);
    COULEUR_LITTERALE.lastIndex = 0;
    if (POLICES_NOMMEES.test(l) && !/^\s*import\b/.test(l)) signaler(f, i + 1, "police nommée", l);
    if (/(fontSize|fontFamily|letterSpacing|lineHeight)\s*:/.test(l)) signaler(f, i + 1, "typographie hors jeton", l);
  });
}

/* ---------- Bilan ---------- */
if (ecarts.length) {
  console.log(`${ecarts.length} écart${ecarts.length > 1 ? "s" : ""} :`);
  for (const e of ecarts) console.log(`  ${e.fichier}:${e.ligne}  ${e.regle}  →  ${e.extrait}`);
  process.exit(1);
}
console.log("Aucun écart : toutes les couleurs, polices et tailles passent par les jetons.");
